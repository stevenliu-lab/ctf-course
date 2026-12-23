---
layout: page
title: "進階 Reverse 4：Stack frame 完整拆解"
---

### 1. 概念講解

Stack frame（堆疊桟）是函式執行期間在堆疊上獨佔的區域，記錄局部變數、被呼叫者保存暫存器、回傳位址與參數傳遞空間。讀者已完成基礎 Lesson 30-36、會使用 Ghidra 與 gdb 基本操作，本課不重教 push/pop/mov 基本定義或 gdb 單步指令，只聚焦「一個完整 stack frame 長什麼樣子、各欄位如何對應 C 語言變數、編譯器與優化旗標如何改變佈局」。

常見誤解是認為 stack frame 只有「局部變數區」與「回傳位址」兩塊。實際上完整 frame 通常包含：arguments（傳遞給被呼叫函式的參數空間，部分呼叫慣例由呼叫者預留）、local variables、saved frame pointer（舊 rbp/ebp）、saved registers（callee-saved 暫存器備份）、return address 與 padding（為維持 16 位元組對齊）。不同編譯器、不同優化層級、甚至是否啟用 frame pointer（-fomit-frame-pointer）都會改變欄位順序與偏移，所以不能死記「rbp-0x10 就是某變數」。

另一個誤解是認為 rbp 永遠是 frame 的固定基底。在現代編譯器預設省略 frame pointer 的情況下，rsp 本身就是動態基底，所有區域都透過 [rsp + 偏移] 或 [rsp - 偏移] 定位。Ghidra 偽代碼中的局部變數偏移（如 local_18h）正是從這個動態基底推導而來。逆向時必須先判斷當前函式是否使用 frame pointer，再決定怎麼讀偏移，否則輕易搞錯變數位置。

對 CTF 來說，精確掌握 stack frame 佈局是緩衝區溢位、格式字串漏洞與 ROP 鏈構造的基礎。溢位時需知道從緩衝區到回傳位址的確切位元組距離，這距離取決於局部變數大小、對齊填充與 saved rbp 是否存在；錯誤假設會導致 payload 偏移錯亂、無法控制 rip。而在 Ghidra 中分析未知函式時，還原 stack frame 欄位能幫助判斷哪些變數是陣列、哪些是指標、哪些是被呼叫者保存的暫存器，進而還原函式簽名與邏輯，找出關鍵比對條件。

惡意程式同樣會操作 stack frame（例如破壞 saved return address、植入 shellcode 或構造 ROP gadget），但課程僅限自己編譯的程式，在隔離環境討論概念，不提供真實樣本取得方式。所有練習請讀者自行編譯，切勿下載未知二進位執行。

這裡的 stack frame 討論以 x86-64 System V AMD64 ABI 為主（與前一課 System V 呼叫慣例銜接），同時簡要提及 32 位元 cdecl 與 x86-64 的差異，避免讀者套用舊經驗。32 位元時代所有參數幾乎都壓堆疊，frame 佈局較固定；x86-64 前六個整數參數在暫存器，stack frame 內的 arguments 區通常只用於第七個起的參數或溢出空間，佈局更彈性也更難逆向。

本課接著會列出相關組合語言指令與分析工具，再提供可編譯的練習程式，讓讀者親手驗證 stack frame 如何隨函式呼叫、巢狀呼叫與優化旗標改變。

### 2. 指令與工具

下面列出與 stack frame 拆解相關的組合語言指令與分析工具，每項附白話說明，讀者可搭配第 3 節的練習程式自行驗證。

- `push src`：將暫存器或立即數壓入堆疊，常見於函式 prologue 保存舊 rbp（push rbp）或 callee-saved 暫存器，也是建立 stack frame 的第一步。
- `pop dest`：從堆疊彈出數值到暫存器，常見於函式 epilogue 還原舊 rbp（pop rbp），與 push 成對出現。
- `mov rbp, rsp`：將 stack pointer 複製給 frame pointer，以 rbp 作為本幀固定基底，局部變數與參數皆透過 [rbp - 偏移] 或 [rbp + 偏移] 定位。
- `sub rsp, imm`：調整 stack pointer 向下擴展 stack frame，為局部變數、saved registers 與對齊填充騰出空間；imm 即為本幀大小（部分會被優化調整）。
- `add rsp, imm`：將 stack pointer 向上回收，銷毀 stack frame，常與 sub rsp 成對出現在 epilogue，或在 call 後清理堆疊上傳遞的參數。
- `call target`：呼叫函式，將下一條指令位址（回傳位址）壓入堆疊並跳轉；回傳位址是 stack frame 中關鍵欄位，也是溢位攻擊常覆蓋的目標。
- `ret`：從堆疊彈出回傳位址並跳回，函式返回；與 call 配對，epilogue 通常在 ret 前完成 stack frame 拆除。
- `leave`：複合指令，等價於 `mov rsp, rbp` 然後 `pop rbp`，快速拆除以 rbp 為基底的 stack frame，常見於編譯器產出的 epilogue。
- `gcc -S -fno-omit-frame-pointer`：產出保留 frame pointer 的組合語言，讓 stack frame 欄位與 rbp 偏移對應更直觀，適合初學拆解。
- `gcc -S -O2 -fomit-frame-pointer`：產出省略 frame pointer 的組合語言，所有區域透過 rsp 動態偏移定位，較貼近實際發行版二進位，逆向難度較高。
- `objdump -d -M intel`：反組譯已編譯二進位，檢視 prologue/epilogue 指令序列、sub rsp 的立即數（frame 大小）與 call/ret 配對。
- `gdb info registers`：查看 rsp、rbp、rip 當前值，搭配 `x/wx $rsp` 或 `x/gx $rbp` 傾印 stack frame 內容，確認各欄位實際數值。
- `gdb x/...wx address`：以十六進位字節傾印記憶體，觀察局部變數、saved rbp 與回傳位址在堆疊上的先後順序與佈局。

第一個範例：含局部變數與巢狀呼叫的函式，觀察完整 prologue 與 epilogue。

```c
#include <stdio.h>

int helper(int x) {
    return x * 2;
}

int target(int a, int b) {
    int local1 = a + b;
    int local2 = helper(local1);
    int local3 = local1 - local2;
    return local3;
}

int main(void) {
    int result = target(10, 20);
    printf("%d\n", result);
    return 0;
}
```

`gcc -O0 -fno-omit-frame-pointer -o frame1 frame1.c`，在 `target` 函式可看到完整的 `push rbp` / `mov rbp, rsp` / `sub rsp, 0x10`（或類似立即數，隨編譯器而異），`local1`/`local2`/`local3` 分佈於 `[rbp-0x4]`、`[rbp-0x8]`、`[rbp-0xc]` 等固定偏移；`helper` 的呼叫會在 `target` 的 stack frame 上預留參數空間並執行 `call`，返回後回傳值在 rax。

第二個範例：省略 frame pointer 與較大局部陣列，觀察 rsp 動態偏移。

```c
#include <stdio.h>
#include <string.h>

void vulnerable(char *input) {
    char buf[64];
    strcpy(buf, input);
    printf("buf = %s\n", buf);
}

int main(void) {
    char data[] = "stack frame demo";
    vulnerable(data);
    return 0;
}
```

`gcc -O0 -fno-stack-protector -fomit-frame-pointer -o frame2 frame2.c`，`vulnerable` 不會建立 rbp 基底，`buf` 位於 `[rsp - 0x40]` 或類似偏移，所有存取皆經 rsp 動態計算；這更接近實際 CTF 二進位，逆向時必須從 `sub rsp, 0x50` 等推算 frame 大小與偏移。此程式僅供在隔離環境下自行編譯學習 stack frame 佈局，不鼓勵對未知二進行溢位測試。

第三個範例：多層巢狀呼叫，觀察回傳位址與 saved rbp 的鏈結。

```c
#include <stdio.h>

void level3(void) {
    printf("level3: returning\n");
}

void level2(void) {
    level3();
}

void level1(void) {
    level2();
}

int main(void) {
    level1();
    return 0;
}
```

`gcc -O0 -fno-omit-frame-pointer -o frame3 frame3.c`，用 gdb 在 `level3` 下斷點，`bt` 可見 `main -> level1 -> level2 -> level3` 呼叫鏈，每層 stack frame 的 saved rbp 串成鏈結，回傳位址各指向呼叫者下一條指令；這正是 `bt` 回溯與 ROP 展開的基礎。

建議驗證步驟：先編譯二進位，再 `objdump -d -M intel` 找到目標函式 prologue/epilogue，接著用 `gdb` 下斷點於函式入口，`info registers` 查看 rsp/rbp，`x/10gx $rsp` 傾印 stack frame 內容，`bt` 查看呼叫鏈，最後對照原始 C 語言確認局部變數偏移與 frame 大小。所有練習請僅限自己編譯的程式，不取得真實樣本。

### 3. 作業

1. 自己編輯 `frame1.c`，編譯後用 `objdump -d -M intel` 找到 `target` 函式，記錄 prologue 中 `push rbp`、`mov rbp, rsp`、`sub rsp` 的立即數，並說明 `local1`/`local2`/`local3` 對應的 rbp 偏移。
2. 自己編輯 `frame2.c`，編譯為 `-fomit-frame-pointer` 版本，用 `objdump -d` 確認所有區域皆透過 rsp 動態偏移存取，並推算 `buf[64]` 距離 rsp 的偏移與 frame 總大小。
3. 自己編輯 `frame3.c`，用 gdb 在最內層函式下斷點，`bt` 查看呼叫鏈，並 `x/gx $rbp` 沿 saved rbp 鏈走訪各層 frame，記錄每層回傳位址指向哪個呼叫者。
4. 撰寫一個含巢狀結構體局部變數與遞迴函式的程式，自己編譯後比較 `-O0` 與 `-O2` 的 stack frame 大小與 prologue 結構，觀察遞迴如何重複建立與銷毀 frame。
5. 在 crackmes.one 或 picoCTF 找屬於「緩衝區溢位入門」「stack frame 分析」或「簡單逆向」類型的題目，用 Ghidra 或 gdb 分析目標函式的 stack frame 欄位與局部變數偏移，不指定密碼或 flag，僅作熟悉工具與題型之用。

所有練習請僅限自己編譯的程式，惡意程式分析僅講概念與隔離環境，不提供真實樣本取得方式。

### 4. 分級提示

提示一方向：先找到目標函式的 prologue，看 `push rbp` / `mov rbp, rsp` / `sub rsp, imm` 三者是否齊全，`sub rsp` 的立即數即為本幀 stack frame 大小（局部變數 + 對齊填充），局部變數會以負偏移從 rbp 或 rsp 定位；若沒有 `mov rbp, rsp`，則表示 frame pointer 被省略，全部改用 rsp 動態偏移。

提示二關鍵指令：重點關注 `push`（保存舊 rbp/callee-saved 暫存器）、`mov rbp, rsp`（建立固定基底）、`sub rsp`（擴展 frame）、`call`（壓回傳位址）、`ret` / `leave`（拆除 frame）；搭配 gdb `info registers` 查看 rsp/rbp，`x/...wx` 傾印 stack 內容，`bt` 查看呼叫鏈與 saved rbp 鏈結。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

1. `target` 的 prologue 應有 `push rbp`、`mov rbp, rsp` 與 `sub rsp, 0x10`（立即數隨編譯器版本而異，以實際輸出為準）；`local1`/`local2`/`local3` 通常對應 `[rbp-0x4]`、`[rbp-0x8]`、`[rbp-0xc]`，實際偏移需依 `objdump -d` 輸出確認，不可假設固定值。
2. `-fomit-frame-pointer` 版本不會出現 `push rbp` / `mov rbp, rsp`，`buf` 會以 `[rsp - 0x40]` 或 `[rsp - 0x50]` 形式存取（含對齊填充），`sub rsp` 立即數即為 frame 總大小；比較 `-O0` 與 `-O2` 時，注意 `-O2` 可能內聯 `helper` 或重組局部變數佈局。
3. `bt` 應顯示 `main → level1 → level2 → level3` 呼叫鏈，每層 `x/gx $rbp` 讀出的值即為上一層的 saved rbp，其上方 8 位元組為該層回傳位址，指向呼叫者中 `call` 指令之後的下一條指令。
4. 遞迴函式每層呼叫都會建立獨立 stack frame，`sub rsp` 與 `push rbp` 會重複執行，`-O2` 可能將尾遞迴優化為迴圈（不再建立新 frame）或內聯，這在 Ghidra 偽代碼中會表現為迴圈而非函式呼叫。
5. 用 Ghidra Decompiler 看目標函式的局部變數欄位（如 `local_28`、`local_18`）與對應偏移，配合 gdb `x/...wx` 確認 buffer 與回傳位址之間的位元組距離，只需理解分支條件與 frame 佈局，不必猜密碼或 flag。

</details>

### 5. 完成勾選

- [ ] 進階 Reverse 4 Stack frame 完整拆解 已完成

---
[← 上一課：進階 Reverse 3 System V 呼叫慣例](lesson3.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 5 編譯器最佳化對反編譯的影響 →](lesson5.html)
---
