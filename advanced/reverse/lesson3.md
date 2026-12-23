---
layout: page
title: "進階 Reverse 3：System V 呼叫慣例"
---

### 1. 概念講解

System V AMD64 ABI 是 x86-64 Linux 與 macOS 預設的函式呼叫慣例，規定參數怎麼傳、回傳值怎麼帶、哪些暫存器要由呼叫者保存、哪些由被呼叫者保存、堆疊怎麼對齊。讀者已讀完基礎 Lesson 30-36、會 Ghidra/gdb 基本操作，這裡不重教暫存器定義或 gdb 指令，只聚焦呼叫慣例如何決定組合語言長什麼樣子，以及在 Ghidra 偽代碼中該如何對應回 C 語言函式簽名。

參數傳遞順序是 rdi、rsi、rdx、rcx、r8、r9，第七個參數起才開始用堆疊。常見誤解是認為所有參數都壓入堆疊，實際上前六個整數/指標參數全在暫存器，堆疊只用於多於六個參數、結構體依值傳遞（視大致而定）與暫存器溢出。這點對 reverse 很重要：看到 Ghidra 偽代碼的函式有六個以下參數，逆向時應去看 rdi/rsi/rdx/rcx/r8/r9 被賦值的地方，而不是盲目找堆疊偏移。

浮點參數使用 xmm0~xmm7，整數與浮點參數各自計數，互不干擾。例如 `void f(int a, double b, int c)` 中，a 進 rdi，b 進 xmm0（不是 xmm1），c 進 rsi。回傳整數在 rax，回傳浮點在 xmm0。若函式同時回傳整數與浮點（結構體），可能 rax 與 xmm0 都有用，這取決於結構體佈局。

caller-saved（呼叫者保存）：rax、rcx、rdx、rsi、rdi、r8~r11、xmm0~xmm15，被呼叫函式可隨意修改，呼叫者若需要這些值在呼叫後仍保留，必須自行壓堆疊備份。callee-saved（被呼叫者保存）：rbx、rbp、r12~r15，被呼叫函式若要用必須先存、用完再還。逆向時看到函式開頭 push rbx / push r12 等，就是 callee-saved 暫存器被佔用的跡象，函式結尾會有對應 pop。

可變參數 varargs（如 printf）需要在 rax 中放入已用的浮點暫存器數量（0~8），這是常見的容易忽略細節。若呼叫 varargs 函式前沒正確設定 rax，行為未定義，對 reverse 來說意味著 printf 類函式的 prologue 可能會檢查 rax。

stack alignment 16 位元組：call 指令前 rsp 必須 16 位元組對齊，因為 call 會壓 8 位元組回傳位址，進入被呼叫函式後 rsp 會是 16n+8，函式內部若要調用其他函式或對齊 SSE 變數，需 sub rsp 使之回到 16 位元組邊界。這對緩衝區溢位與 ROP 很重要，因為錯位的 rsp 可能導致崩潰或無法對齊。

red zone 是 rsp 下方 128 位元組區域，被呼叫函式可在不調整 rsp 的情況下使用這塊空間當暫存，但不得假設跨函式呼叫後內容仍在。葉子函式（不再呼叫其他函式）常利用 red zone 避免 sub rsp，逆向時看到函式沒有 sub rsp 卻在 [rsp-0x20] 存取變數，很可能是 red zone 用法。

整數與浮點參數分開計數：`void f(int a, double b, int c)` 中，a 進 rdi，b 進 xmm0（而非 xmm1），c 進 rsi。這是 System V 與舊版 32 位元呼叫慣例最大的差異之一，32 位元時代所有參數都壓堆疊，而 x86-64 大量使用暫存器，逆向時不能套用舊經驗。回傳值整數在 rax，浮點在 xmm0，若回傳結構體體積較大，編譯器可能改為隱藏第一個參數指標（sret），這在 Ghidra 偽代碼中會顯示為多一個輸出指標參數。

對 CTF 來說，理解呼叫慣例能從 Ghidra 偽代碼還原函式參數個數與類型，找出關鍵比對的參數來自哪個暫存器，並在溢位漏洞中精確控制 rdi/rsi/rdx 等參數去呼叫 system 或 execve。惡意程式同樣會利用呼叫慣例傳遞 API 參數，但課程僅限自己編譯的程式，在隔離環境討論概念，不提供真實樣本取得方式。

### 2. 指令與工具

下面列出與 System V 呼叫慣例相關的指令與工具，並給可直接編譯的 C 原始碼示範多參數函式、結構體傳遞、varargs。讀者請自行編譯，用 gcc -S / objdump -d / gdb info registers 驗證，實際輸出會隨編譯器版本與優化旗標而異，以下僅為結構參考。

- `mov dest, src`：暫存器間搬移參數，例如 `mov %esi, %edx` 表示把第二個參數挪到第三個參數位置。
- `call target`：呼叫函式，壓回傳位址，進入目標；對應 C 語言函式呼叫。
- `ret`：從堆疊彈出回傳位址跳回，對應函式返回。
- `push src / pop dest`：保存或還原 callee-saved 暫存器，或在堆疊上傳遞第七個起的參數。
- `sub rsp, imm / add rsp, imm`：調整堆疊指針，為局部變數騰空間或維持 16 位元組對齊。
- `movaps / movsd / movss`：xmm 間的浮點數搬移，對應浮點參數傳遞。
- `gcc -S`：產出組合語言，檢視參數放入哪個暫存器、函式 prologue/epilogue 長什麼樣子。
- `objdump -d -M intel`：反組譯二進位，看機器碼與對應位址，確認 call 與 ret 配對。
- `gdb info registers`：單步中查看 rax/rdi/rsi/rdx/rcx/r8/r9 與 xmm0~xmm7，確認參數與回傳值實際內容。

第一個範例：多參數函式，觀察前六個參數如何分布到 rdi/rsi/rdx/rcx/r8/r9。

```c
#include <stdio.h>

int six_params(int a, int b, int c, int d, int e, int f) {
    return a + b + c + d + e + f;
}

int seven_params(int a, int b, int c, int d, int e, int f, int g) {
    return a + b + c + d + e + f + g;
}

int main(void) {
    printf("%d\n", six_params(1, 2, 3, 4, 5, 6));
    printf("%d\n", seven_params(1, 2, 3, 4, 5, 6, 7));
    return 0;
}
```

`gcc -O0 -fno-omit-frame-pointer -S -o six.s six.c`，在 `six_params` 應看到參數直接以 rdi/rsi/rdx/rcx/r8/r9 參與運算，不壓堆疊；`seven_params` 的第七個參數 `g` 則會從堆疊偏移讀取（如 `[rsp+0x8]` 或函式 prologue 後的固定偏移），這就是 System V 第七參數起用堆疊的體現。

第二個範例：結構體依值傳遞，觀察大結構體是否改用堆疊或指標。

```c
#include <stdio.h>

typedef struct {
    int x;
    int y;
    int z;
    int w;
} point4;

int sum_point(point4 p) {
    return p.x + p.y + p.z + p.w;
}

int main(void) {
    point4 p = {1, 2, 3, 4};
    printf("%d\n", sum_point(p));
    return 0;
}
```

`gcc -O0 -S -o point.s point.c`，對照 `sum_point` 如何存取 `p` 的四個成員，體會結構體依值傳遞在 System V 下的暫存器與堆疊分配，以及 Ghidra 如何將其還原為結構體參數。

第三個範例：varargs 與浮點參數，觀察 xmm 與 rax 的用法。

```c
#include <stdio.h>

void print_mix(int a, double b, ...) {
    printf("a=%d b=%f\n", a, b);
}

int main(void) {
    print_mix(42, 3.14);
    return 0;
}
```

`gcc -O0 -S -o mix.s mix.c`，觀察 `a` 進 rdi，`b` 進 xmm0，以及呼叫 `printf` 前 rax 是否被設定為已用浮點暫存器數量。讀者可用 gdb `info registers` 單步確認寄存器內容與 xmm 寄存器狀態。

建議驗證步驟：先 `gcc -O0 -fno-omit-frame-pointer -o prog prog.c` 編譯二進位，再 `objdump -d -M intel prog` 反組譯找到目標函式，接著用 `gdb prog` 下斷點於函式入口，`info registers` 查看參數暫存器，`si` 單步追蹤呼叫與回傳，最後對照原始 C 語言確認呼叫慣例是否符合預期。所有練習請僅限自己編譯的程式，不取得真實樣本。

### 3. 作業

1. 自己編輯 `six_params.c` 與 `seven_params.c`，編譯後用 `objdump -d -M intel` 找到兩個函式，確認前六個參數分別放在 rdi/rsi/rdx/rcx/r8/r9，第七個參數從哪個堆疊偏移讀取。
2. 自己編輯 `point.c`，編譯後用 Ghidra 或 `objdump -d` 對照 `sum_point`，說明結構體四個成員如何從暫存器或堆疊取得，並判斷是否依值傳遞。
3. 自己編輯 `mix.c`，編譯後用 gdb `info registers` 在 `print_mix` 入口與呼叫 `printf` 前檢查 rdi、xmm0、rax，確認整數參數、浮點參數與 varargs 浮點計數器的對應。
4. 撰寫一個含八個以上整數參數的函式，自己編譯後比較 `-O0` 與 `-O2` 的組合語言，觀察多餘參數如何上堆疊與優化後的變化。
5. 在 crackmes.one 或 picoCTF 找屬於「函式呼叫與參數傳遞」或「簡單逆向」類型的題目，用 Ghidra 或 gdb 分析關鍵函式的參數來源暫存器，不指定密碼或 flag，僅作熟悉工具與題型之用。

所有練習請僅限自己編譯的程式，惡意程式分析僅講概念與隔離環境，不提供真實樣本取得方式。

### 4. 分級提示

提示一方向：先找到目標函式的 prologue，看前六個參數被寫入哪些暫存器（rdi/rsi/rdx/rcx/r8/r9），第七個參數起則在 `[rsp + 偏移]`，這就是參數傳遞的對應關係。

提示二關鍵指令：重點關注 `mov`（參數搬移）、`call`（函式呼叫）、`ret`（回傳）、`sub rsp/add rsp`（堆疊對齊），浮點參數則搭配 `movsd`/`movss` 與 xmm 寄存器；用 gdb `info registers` 即可即時確認。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

1. `six_params` 應直接用 rdi/rsi/rdx/rcx/r8/r9 運算，`seven_params` 的第七個參數會從堆疊固定偏移讀取（例如 prologue 後的 `[rsp+0x8]` 或對應位置），實際偏移隨編譯器而異，以 `objdump -d` 輸出為準。
2. `sum_point` 的四個成員通常會被拆開放入連續暫存器（rdi/rsi/rdx/rcx）或堆疊，Ghidra 偽代碼會顯示為 `point4 p` 結構體參數，對照成員存取即可確認依值傳遞。
3. `print_mix` 入口時 `a` 在 rdi，`b` 在 xmm0，呼叫 `printf` 前 `rax` 應為已用浮點暫存器數量（這裡通常為 1），用 `info registers` 與 `print/x $rax` 確認。
4. `-O0` 通常保留明確的參數暫存器搬移與堆疊佈局，`-O2` 可能內聯、重組暫存器或刪除無用指令，比較時關注第七個起的參數是否仍上堆疊，以及 prologue 是否仍維持 16 位元組對齊。
5. 用 Ghidra Decompiler 看偽代碼中的函式簽名與參數使用，配合 gdb `info registers` 確認關鍵比對的參數來自 rdi/rsi/rdx 等哪個暫存器，只需理解分支條件，不必猜密碼或 flag。

</details>

### 5. 完成勾選

- [ ] 進階 Reverse 3 System V 呼叫慣例 已完成

---
[← 上一課：進階 Reverse 2 常用指令精讀](lesson2.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 4 Stack frame 完整拆解 →](lesson4.html)
---
