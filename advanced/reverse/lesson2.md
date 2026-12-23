---
layout: page
title: "進階 Reverse 2：常用指令精讀"
---

### 1. 概念講解

x86-64 的組合語言指令是逆向分析的最小語法單元，理解每條指令的語意與副作用，比單純背指令碼更重要。讀者已讀完基礎 Lesson 30-36、會 Ghidra/gdb 基本操作，這裡不重教暫存器定義或 gdb 指令，只聚焦常見指令如何組合成高層語言結構。

mov 是資料搬移，把來源複製到目的，不會修改 rflags 旗標。lea 是「載入有效位址」，常用來算地址或做乘法，但不會實際讀取記憶體內容，所以即使計算出的位址非法也不會段錯誤。這是逆向時容易混淆的兩個指令：mov 改動資料，lea 改動位址。

cmp 會做減法但不存結果，只更新 rflags；test 做 AND 也不存結果，常用來檢查某個值是否為零。兩者都不改動操作元，只為後續條件跳轉準備旗標。常見誤解以為 cmp a, b 等於 b - a，實際上是 a - b，操作元順序反過來會讓條件跳轉反向，逆向時要特別留意。

條件跳轉（je/jne/jl/jg 等）根據 rflags 的旗標決定是否改變執行流，這是 if-else 與 switch 在組合語言中的直接對應。條件跳轉只有「跳」或「不跳」兩種可能，沒有同時執行兩個分支。if-else 通常編譯為「先跳過 else 區塊，執行 if 區塊，再跳過結尾」，讀 Ghidra 偽代碼時要對應回原始 if/else 結構。

switch 經編譯器優化後常變成跳轉表（jump table），用 lea 算索引、cmp 做邊界檢查、間接 jmp 跳轉，與 if-else 鏈長得很不同。遇到大量連續 cmp + je 可能是 if-else 鏈，遇到 lea + 間接 jmp 則可能是 jump table，兩者在 Ghidra 中的圖表與偽代碼外觀也不同。

call 會把下一條指令位址壓入堆疊作為回傳位址，然後跳到目標執行；ret 從堆疊彈出位址跳回，兩者配對構成函式呼叫。push/pop 維護堆疊，函式序言常見 push rbp / mov rbp, rsp / sub rsp, imm，收尾則是 leave / ret。理解這組指令才能還原堆疊框架與找到回傳位址，這也是緩衝區溢位的核心。

陣列索引通常編碼為 base + index * scale + disp，lea 恰好能在一條指令內完成這個地址計算，逆向時看到 lea rax, [rdi + rsi*4] 往往對應陣列或結構體存取。結構體成員存取同樣會用 base + 固定偏移，lea 與 mov 的組合暗示了資料結構的佈局。

這些指令很少單獨出現，而是組合成模式：mov 載入參數 → cmp/test 比較 → 條件跳轉分支 → call 調用函式 → ret 回傳。逆向時不要只看單條指令，要看指令群如何對應 C 語言的 if/else、switch、函式呼叫與陣列索引。

對 CTF 來說，關鍵比對、密碼檢查、license 驗證常透過 cmp 更新 rflags 再用 je/jne 分支，理解這些指令才能找出分支條件並繞過。進階 reverse 題會混淆控制流，例如用 jump table、間接 call 或異常處理跳轉，熟悉基礎指令組合是識別混淆的前提。

惡意程式同樣會用這些指令做 API 呼叫與記憶體操作，但課程練習僅限自己編譯的程式，不取得真實樣本，並在隔離環境中討論概念，不提供真實樣本取得方式。

### 2. 指令與工具

下面列出常用指令的白話說明，並給可直接編譯的 C 原始碼與 gcc -S / objdump -d 輸出範例，讓讀者對照指令與原始碼。實際輸出會隨編譯器版本與優化旗標而異，以下僅為結構參考。

- `mov dest, src`：把 src 的值複製到 dest，最常見的資料傳輸，不修改旗標。
- `lea dest, [mem]`：載入有效位址，常用來算地址或做乘法，不實際讀取記憶體。
- `push src`：把 src 壓入堆疊，rsp 遞減 8 位元組。
- `pop dest`：從堆疊頂端彈出值到 dest，rsp 遞增 8 位元組。
- `call target`：把下一條指令位址壓入堆疊，跳到 target 執行函式。
- `ret`：從堆疊彈出位址跳回，對應 call 的回傳。
- `cmp a, b`：做 a - b 不存結果，只更新 rflags 供條件跳轉用。
- `test a, b`：做 a AND b 不存結果，常用來檢查值是否為零或某位元是否置位。
- `je/jne/jl/jg/jmp`：條件或無條件跳轉，依 rflags 旗標決定執行流。
- `add/sub/imul`：整數算術，結果通常存回第一個操作元。

第一個範例：if-else 分支，觀察 cmp 與條件跳轉如何對應。

```c
#include <stdio.h>

int check(int v) {
    if (v == 42) {
        return 1;
    } else {
        return 0;
    }
}

int main(void) {
    int r = check(42);
    printf("%d\n", r);
    return 0;
}
```

編譯出組合語言：`gcc -O0 -fno-omit-frame-pointer -S -o check.s check.c`。開啟 `check.s`，應能看到類似下面的片段（範例，實際行號與位址會不同）：

```
    cmp     $0x2a, %edi
    je      .L2
    mov     $0, %eax
    jmp     .L3
.L2:
    mov     $1, %eax
.L3:
    rep ret
```

再用 `objdump -d -M intel check` 查看機器碼與對應位址（範例）：

```
0000000000001139 <check>:
    1139:   83 ff 2a                cmp    edi,0x2a
    113c:   74 05                   je     1143 <check+0xa>
    113e:   b8 00 00 00 00          mov    eax,0x0
    1143:   c3                      ret
```

這裡 `cmp $0x2a, %edi` 對應 `v == 42`，`je` 跳到回傳 1 的分支，落底則回傳 0，正好是 if-else 的結構。

第二個範例：switch 對應跳轉表，觀察 lea 與間接跳轉。

```c
#include <stdio.h>

int pick(int idx) {
    switch (idx) {
        case 0: return 10;
        case 1: return 20;
        case 2: return 30;
        default: return 99;
    }
}

int main(void) {
    printf("%d\n", pick(1));
    return 0;
}
```

`gcc -O2 -S -o pick.s pick.c`，可能會看到類似：

```
    cmpl    $2, %edi
    ja      .L4
    lea     .L5(%rip), %rax
    movslq  (%rdi,%rax,4), %rax   ; 範例結構，實際語法視編譯器而定
    jmp     *%rax
.L4:
    movl    $99, %eax
    ret
```

`lea` 算出跳轉表基址、`cmpl $2` 做邊界檢查、`jmp *%rax` 間接跳轉，這就是 switch 被編譯成跳轉表的典型型態。

第三個範例：陣列索引與函式呼叫，觀察 lea、call、ret、push/pop。

```c
#include <stdio.h>

int sum_array(int *arr, int n) {
    int s = 0;
    for (int i = 0; i < n; i++) {
        s += arr[i];
    }
    return s;
}

int main(void) {
    int a[] = {1, 2, 3, 4, 5};
    int r = sum_array(a, 5);
    printf("%d\n", r);
    return 0;
}
```

`gcc -O0 -fno-omit-frame-pointer -S -o sum.s sum.c`，在 `sum_array` 內部應能看到類似 `lea` 計算 `arr + i*4` 的地址、`mov` 讀取元素、`add` 累加，以及函式進出的 push/pop 與 call/ret。讀者可自行編譯後用 gdb 單步對照。

建議工具：`gcc -S` 產出組合語言，`objdump -d -M intel` 反組譯二進位，`gdb` 單步監看 rflags 與指令執行，Ghidra 反編譯對照高層結構。所有練習請僅限自己編譯的程式，不取得真實樣本。

### 3. 作業

1. 自己編譯上面 `check.c`、`pick.c`、`sum.c`，用 `gcc -S` 與 `objdump -d` 產出組合語言，找出 cmp/test、條件跳轉、lea、call/ret 各出現在哪，並對照原始 C 語言邏輯。
2. 修改 `check.c` 的比較常數與條件（例如 `v > 42`、`v != 0`），重新編譯，觀察條件跳轉從 `je` 變成 `jne`/`jg` 等，確認旗標與跳轉的對應關係。
3. 撰寫一個含多個 case 的 switch 程式，用 `-O0` 與 `-O2` 分別編譯，比較是 if-else 鏈還是跳轉表，說明 lea 與間接 jmp 的出現。
4. 撰寫一個陣列處理程式，用 gdb 單步監看 lea 算出的地址與 mov 讀取的值，確認陣列索引對應的 base + index * scale + disp。
5. 在 crackmes.one 或 picoCTF 找屬於「基礎組合語言分支」或「簡單逆向」類型的題目，用 Ghidra 或 gdb 反編譯，從 cmp/test 與條件跳轉判斷關鍵比對邏輯。不指定密碼或 flag，僅作熟悉工具與題型之用。

所有練習請僅限自己編譯的程式，惡意程式分析僅講概念與隔離環境，不提供真實樣本取得方式。

### 4. 分級提示

提示一方向：先找到 cmp 或 test 指令，確認它比較的是哪兩個值，再看緊隨其後的條件跳轉往哪兩個地址跳，這就是 if-else 或 switch 的分支條件。

提示二關鍵指令：重點關注 `cmp`、`test` 與 `je/jne`，這三個足夠解開大部分基礎分支比對；遇到陣列或結構體存取則搭配 `lea` 查看地址計算。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

1. 用 `objdump -d -M intel` 或 Ghidra 找到 `cmp` / `test`，記錄它前後的條件跳轉目標，用 gdb `si` 單步確認各分支執行到哪。
2. 改比較常數後重新編譯，對照兩個 `.s` 檔，比較跳轉指令碼與目標位址的變化。
3. `-O0` 較可能產生 if-else 鏈（連續 cmp + je），`-O2` 較可能產生跳轉表（lea + 間接 jmp），比較時關注這兩種型態。
4. 在 gdb 用 `break *address` 下在陣列存取前後，`print/x $rax` 查看 lea 算出的地址，`x/w $rax` 查讀取的值，驗證 base + index*scale + disp。
5. 用 Ghidra Decompiler 看偽代碼，對照 gdb 的 `info registers`，找出哪個 cmp 後接了決定通關與否的 je/jne，只需理解分支條件，不必猜密碼或 flag。

</details>

### 5. 完成勾選

- [ ] 進階 Reverse 2 常用指令精讀 已完成

---
[← 上一課：進階 Reverse 1 x86-64 暫存器全貌](lesson1.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 3 System V 呼叫慣例 →](lesson3.html)
---
