---
layout: page
title: "進階 Reverse 1：x86-64 暫存器全貌"
---

### 1. 概念講解

x86-64 是一個 CISC 架構，指令長度不固定，暫存器既作為運算中的臨時存放點，也扮演堆疊與呼叫慣例的橋頭堡。對比 32 位元，64 位元多了 8 個通用暫存器（r8~r15），並把舊的 eax/ebx 等擴充為 rax/rbx，位寬從 32 位元變成 64 位元。理解暫存器不是為了背定義，而是為了從組合語言還原出程式的資料流與控制流，這對 CTF 逆向與 pwn 都是基礎。

常見誤解以為 rax 是「回傳值暫存器」所以只用來放結果，其實 rax 是通用暫存器，只是 System V AMD64 ABI 約定函式回傳值存於 rax，編譯器也常把 rax 當作累加器來做算術運算。另一個誤解是認為 rbp 必須當作堆疊框架指標，現代編譯器預設常會用 `-fomit-frame-pointer` 省掉 rbp，讓 rbp 變成一般通用暫存器，這時 Ghidra 或 gdb 看到的 stack frame 結構會和教科書不一樣，要靠 rsp 做參考才對。

x86-64 通用暫存器可拆成不同位寬的子暫存器，例如 rax 是 64 位元，eax 是低 32 位元，ax 是低 16 位元，al 是低 8 位元。寫入較小的子暫存器不會影響高位元，但寫入 32 位元子暫存器（如 eax）會自動清零上位 32 位元，這是組合語言與 C 語言互操作時容易踩的坑。r8~r15 同樣有 r8d/r8w/r8b 這類子暫存器，但在組合語法中需要加 REX 前綴才能存取，編譯器會自動處理，人工寫組合語言時要特別留意。

rip（指標暫存器）指向下一條要執行的指令，在 x86-64 中可用「相對 rip 位址」（RIP-relative addressing）來存取全域變數與字串常數，這是位置無關程式碼（PIC）的關鍵。reverse 時看到 `[rip + 0x2000]` 這類記憶體操作，通常就是在存取 BSS 或 .rodata 區的全域變數，而不是堆疊上的區域變數。gdb 的 `info registers rip` 能直接看目前執行點。

rsp 是堆疊指標，永遠指向堆疊頂端；push 會先遞減 rsp 再寫入，pop 會先讀出再遞增 rsp。呼叫函式時 call 指令會把下一條指令的位址 push 進堆疊作為回傳位址，ret 則從堆疊彈出位址跳回去。CTF pwn 中的緩衝區溢位本質上就是覆寫 rsp 上方儲存的回傳位址，所以理解 rsp 與 ret 的運作是逆向與利用開發的共同基礎。

rbp 傳統上是堆疊基址指標，函式進入時會 push 舊 rbp 並將 rsp 複製給 rbp，建立堆疊框架，讓區域變數與參數能用 rbp + 偏移來存取。但為了效能與多出一個暫存器，現代編譯器常省略 rbp，此時區域變數直接用 rsp + 偏移存取。Ghidra 反編譯出來的變數佈局與 rbp 是否被省略有關，遇到看不懂的 stack frame 時先確認編譯選項。

rflags 是狀態暫存器，不是一般用來存數值的暫存器，而是記錄運算結果的條件碼，例如零旗標 ZF、進位旗標 CF、符號旗標 SF、溢位旗標 OF。cmp 指令會做減法但不存結果，只更新 rflags，之後的 je/jne/jl/jg 等條件跳轉就是根據 rflags 決定是否跳轉。逆向時遇到條件分支，本質上都是在解讀 rflags 的哪個旗標被設定，這是理解 if-else 與 switch 組合語言的核心。

SIMD/XMM 暫存器用來處理多媒體與向量運算，xmm0~xmm15 各 128 位元，能同時處理 4 個 float 或 2 個 double。System V AMD64 ABI 約定浮點數參數與回傳值使用 xmm0~xmm1，逆向遇到 `movss`、`addsd`、`xmm0` 時通常代表程式在做浮點運算，而不是整數邏輯。malware 雖然也可能用 SIMD 做混淆，但初學重點先放在整數暫存器與呼叫慣例上。

呼叫慣例（calling convention）規定誰負責存回暫存器、參數怎麼傳、堆疊怎麼清理。Linux x86-64 用 System V AMD64 ABI，前六個整數參數依序放在 rdi、rsi、rdx、rcx、r8、r9，浮點參數放在 xmm0~xmm7，回傳值在 rax（與 xmm0）。被呼叫者必須保存的暫存器（callee-saved）包括 rbx、rbp、r12~r15，函式用到這些暫存器時要先 push 存起來，離開前再 pop 還原。調用者負責保存的暫存器（caller-saved）包括 rax、rcx、rdx、rsi、rdi、r8~r11，被呼叫者可隨意修改。逆向時看函式開頭 push rbx/r12/r13/r14/r15，就知道該函式會用到 callee-saved 暫存器，這對還原函式簽名很有幫助。

對 CTF 的關係在於：暫存器是資料流的最小單位，逆向時從 rax/rdi/rsi 等暫存器的流向就能推測函式參數與回傳值，從 rflags 的條件跳轉還原分支邏輯，從 rsp/rbp 還原堆疊佈局。 crackmes 與 reverse 題裡的關鍵比對常透過 cmp 更新 rflags 再用 je/jne 分支，理解暫存器才能看穿防偵測與混淆。惡意程式分析同樣要從暫存器用法找出 API 呼叫與記憶體操作，但實作練習請僅限自己編譯的程式，不取得真實樣本，並在隔離環境中進行。

### 2. 指令與工具

下面列出幾個與暫存器直接相關的組合語言指令，每個都附白話說明，並給可直接編譯的 C 與組合語言範例。

- `mov dest, src`：把 src 的值複製到 dest，是最常見的資料傳輸指令，不會修改旗標。
- `lea dest, [mem]`：載入有效位址，常用來算地址或做乘法，不會實際讀取記憶體內容。
- `push src`：把 src 的值壓入堆疊，rsp 遞減 8 位元組。
- `pop dest`：從堆疊頂端彈出值到 dest，rsp 遞增 8 位元組。
- `call target`：把下一條指令位址壓入堆疊，然後跳到 target 執行函式。
- `ret`：從堆疊彈出位址跳回，對應 call 的回傳。
- `cmp a, b`：做 a - b 但不存結果，只更新 rflags 供後續條件跳轉用。
- `test a, b`：做 a AND b 但不存結果，常用來檢查某個位元是否為零或兩值是否相等。
- `je/jne/jl/jg/jmp`：條件或無條件跳轉，依 rflags 旗標決定是否改變執行流。
- `add/sub/mul/imul/div/idiv`：整數算術，結果通常存回第一個操作元，除法會用到 rax/rdx 作為被除數與餘數。
- `movsd/movss/addsd/subsd`：XMM/SIMD 浮點數指令，對應 double 與 float 運算。
- `cpuid`：取得 CPU 廠牌與功能資訊，結果會寫入 eax、ebx、ecx、edx，常用來偵測虛擬化環境。

第一個範例：用 C 語言加內嵌組合語言，觀察 rax、rdi、rsi 如何傳遞參數與回傳值。

```c
#include <stdio.h>

static long add_asm(long a, long b) {
    long result;
    __asm__ volatile (
        "mov %1, %%rax\n\t"
        "add %2, %%rax\n\t"
        "mov %%rax, %0\n\t"
        : "=r" (result)
        : "r" (a), "r" (b)
        : "rax"
    );
    return result;
}

int main(void) {
    long x = 10, y = 32;
    long z = add_asm(x, y);
    printf("%ld + %ld = %ld\n", x, y, z);
    return 0;
}
```

編譯與執行：`gcc -no-pie -o add_asm add_asm.c && ./add_asm`。在 gdb 中用 `break add_asm`、`run`、`info registers rax rdi rsi` 觀察參數與回傳值在暫存器中的變化。

第二個範例：用 `gcc -S` 查看編譯器如何使用暫存器與呼叫慣例。

```c
long foo(long a, long b, long c) {
    long d = a + b;
    long e = d * c;
    return e;
}

int main(void) {
    return foo(2, 3, 4);
}
```

編譯出組合語言：`gcc -O0 -fno-omit-frame-pointer -S -o foo.s foo.c`。開啟 `foo.s` 觀察 `mov %rdi, -8(%rsp)` 這類指令，確認前六個整數參數分別放在 rdi、rsi、rdx，以及區域變數如何用 rsp 偏移存取。再換成 `-O2 -fomit-frame-pointer` 重新編譯，比較 rbp 是否仍被當作堆疊框架指標，體會現代編譯器對暫存器的不同用法。

### 3. 作業

1. 自己編譯上面 `add_asm.c` 與 `foo.c`，用 gdb 逐單步監看 rax、rdi、rsi、rsp、rbp、rflags 的變化，記錄每個暫存器在函式進入、運算、回傳時的值。
2. 用 `gcc -S` 產出 `foo.c` 的兩種組合語言（`-O0 -fno-omit-frame-pointer` 與 `-O2 -fomit-frame-pointer`），對比 rbp 是否被省略，並說明區域變數偏移如何變化。
3. 撰寫一個小程式，用內嵌組合語言呼叫 `printf`，將三個整數參數傳入並觀察 rdi、rsi、rdx、rcx、r8、r9 的實際用法。
4. 在 crackmes.one 或 picoCTF 找屬於「x86-64 基礎組合語言」或「簡單逆向」類型的題目，嘗試用 Ghidra 或 gdb 反編譯，從寄存器流向判斷關鍵比對邏輯。不指定密碼或 flag，僅作熟悉工具與題型之用。

所有練習請僅限自己編譯的程式，惡意程式分析僅講概念與隔離環境，不提供真實樣本取得方式。

### 4. 分級提示

提示一方向：先確認函式參數存在那些暫存器，再追蹤 cmp 指令怎麼改寫 rflags，最後看條件跳轉往哪兩個分支跳。

提示二關鍵指令：重點關注 `mov`、`cmp`、`test` 與 `je/jne`，這四個足夠解開大部分基礎分支邏輯。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

1. 用 `break *address` 下在 `call printf` 前後，`info registers` 看 rdi/rsi/rdx 分別裝什麼，用 `si` 單步追蹤寄存器值。
2. 兩個 `.s` 檔案用 `diff` 對比，`-fomit-frame-pointer` 版本不會出現 `push %rbp` / `mov %rsp, %rbp`，區域變數偏移直接相對於 rsp。
3. 內嵌組合語言把參數先放到 rdi/rsi/rdx，再 `call printf`，呼叫後檢查 rax 回傳值是否為輸出字元數。
4. 用 Ghidra 的 Decompiler 看偽代碼，對照 gdb 的 `info registers`，找出哪個 cmp 後面接了決定通關與否的 je/jne，不必猜密碼，只需理解分支條件。

</details>

### 5. 完成勾選

- [ ] 進階 Reverse 1 x86-64 暫存器全貌 已完成

---
[← 回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 2 常用指令精讀 →](lesson2.html)
---
