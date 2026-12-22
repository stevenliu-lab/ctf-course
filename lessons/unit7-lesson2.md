---
layout: page
title: "Lesson 33：組合語言入門（mov、cmp、jmp、call）"
---


### 1. 概念講解

組合語言是介於機器碼與高階語言之間的一層，每條指令幾乎對應一條 CPU 能直接執行的機器碼。簡單來說，組合語言告訴 CPU「把數字從哪裡搬到哪裡」、「兩個數比大小、誰大誰小」、「依比較結果決定執行哪一條指令」以及「呼叫一個函式並等它結束後再回來」。生活例子像餐廳廚房：`mov` 是廚師把食材從冰箱搬到砧板；`cmp` 是廚師比較兩盤食材的重量；`jmp` / `je` / `jne` 是廚師依比較結果決定「繼續炒這盤」還是「換做那盤」；`call` 是廚師請另一位專案師傅處理一道菜，做完後回到原崗位繼續。

x86-64 架構常見的基本指令，每個只說一句白話：`mov` 把數字從來源搬到目的地；`add` 把兩個數相加；`sub` 做減法；`cmp` 比較兩個數，只設定標誌位不改寫原數；`jmp` 無條件跳到另一個位址繼續執行；`je`（等於時跳）比較結果相等就跳轉；`jne`（不等於時跳）比較結果不相等就跳轉；`call` 呼叫函式並把「回來後要執行哪裡」記下來；`ret` 從函式回到呼叫處；`push` 往 stack 放一個數；`pop` 從 stack 拿一個數。

高階語言的 `if-else` 在組合語言裡長怎樣？編譯器通常會把條件式編譯成 `cmp` 比較，再接 `je` / `jne` / `jg` / `jl` 等條件跳轉，符合條件就跳過去執行另一區塊，否則就繼續往下走。迴圈同樣是靠跳轉實現：先用 `cmp` 或 `dec` 檢查計數器是否達到終止條件，還沒到就用 `jmp` 跳回迴圈開頭繼續，到了就跳出迴圈繼續往下執行。看懂這些邏輯，你就能從組合語言看出「這裡有個 if」或「這裡有個 for 迴圈」，不需要自己寫組合語言也能看懂逆向分析。

為什麼要學這些？因為反組譯工具（Ghidra、objdump、GDB）顯示的都是組合語言，你要理解程式真正做了什麼（例如比較輸入密碼、決定跳到成功或失敗分支），就必須認得 `cmp` 與 `jmp` 的意義。這一課只要求「看得懂」，不要求「會寫」，重點在於建立對指令與控制流程的直覺，為後續看 crackme 與漏洞分析打下基礎。

建議用 `gcc -S` 直接把 C 程式編譯成組合語言檔案，肉眼看到 `mov`、`cmp`、`jmp` 等指令長什麼樣，這是學習組合語言最直覺的起點，不需要安裝額外的反組譯工具。

### 2. 指令範例（Arch Linux）

檢查目前 CPU 架構是否為 x86-64：

```bash
uname -m
lscpu | head -20
```

準備一個包含 if 與迴圈的小 C 程式，讓我們後續看它編譯後的組合語言：

```c
#include <stdio.h>

int check_value(int x) {
    if (x == 100) {
        return 1;
    }
    return 0;
}

int main(void) {
    int i;
    int sum = 0;
    for (i = 0; i < 5; i++) {
        sum = sum + i;
    }
    printf("sum = %d\n", sum);
    return check_value(sum);
}
```

用 gcc 編譯成執行檔（`-g` 方便後續用 GDB 查看）：

```bash
gcc -g -o demo demo.c
```

用 `gcc -S` 產生組合語言（Intel 語法，較易閱讀），這是學習組合語言最直接的方式：

```bash
gcc -S -masm=intel -o demo.s demo.c
```

查看產生的組合語言檔案，找出 `check_value` 與 `main` 中的 `mov`、`cmp`、`je`、`jne`、`call`、`ret`：

```bash
cat demo.s
```

只看 `check_value` 函數的組合語言：

```bash
grep -A 20 '<check_value>:' demo.s || grep -A 20 'check_value:' demo.s
```

只看 `main` 函數中的迴圈與 `call printf` 部分：

```bash
grep -A 40 '<main>:' demo.s || grep -A 40 'main:' demo.s
```

用 objdump 反組譯已編譯的執行檔，確認組合語言與機器碼的對應：

```bash
objdump -d -M intel ./demo | grep -A 40 '<main>:'
```

用 GDB 在 main 下斷點，單步執行並觀察 rip 與暫存器變化：

```bash
gdb ./demo
```

在 GDB 中：

```gdb
break main
run
disassemble main
stepi
info registers rip rax rbx rcx rdx rsp rbp
quit
```

### 3. 講義後作業

**概念驗證題**

1. `mov`、`cmp`、`je`、`jne` 四條指令分別做什麼？請用一句白話說明每條。
2. 在組合語言中，`if (x == 100)` 大約會對應到哪兩條指令組合？為什麼 `cmp` 之後通常緊接著 `je` 或 `jne`？
3. `call` 與 `ret` 怎麼配合使用？`ret` 怎麼知道要回到哪裡繼續執行？

**對應練習**

- 編譯上方 `demo.c`，用 `gcc -S -masm=intel` 產生 `demo.s`，找出 `check_value` 中的 `cmp` 與條件跳轉，嘗試標註出哪裡對應到 C 語言的 `if (x == 100)`。
- 用 GDB 執行 `./demo`，在 `main` 下斷點，單步執行幾條指令，觀察 `rip`、`rsp` 與 `rax` 如何變化。
- 在 crackmes.one 找一個難度標記為「Very Easy」的 x86-64 crackme，只使用 `file`、`strings` 與 `objdump -d` 靜態觀察，嘗試找出主迴圈與比較邏輯所在；僅記錄分析方法，不尋找或公開完整密碼。

### 4. 分級提示

**提示一**：`mov` 是搬移、`cmp` 是比較只設標誌、`je` / `jne` 是依比較結果決定跳不跳；`if` 對應到「比較後條件跳轉」，迴圈對應到「跳回開頭繼續，直到條件不滿足才跳出」。

**提示二**：`call` 會把下一條指令的位址（回傳位址）存進 stack，`ret` 會從 stack 取出該位址並跳回去，所以 `call` 與 `ret` 必須成對出現。`gcc -S -masm=intel` 產出的 `.s` 檔最適合初學者逐行閱讀，不需要反組譯工具。

<details>
<summary>參考作答（點擊展開，不含完整 crackme 密碼）</summary>

1. `mov` 把數字從來源搬到目的地；`cmp` 比較兩個數，只設定 CPU 內部標誌位，不改寫原數；`je` 在比較結果「相等」時跳轉到新位址；`jne` 在比較結果「不相等」時跳轉到新位址。
2. 大約對應到 `cmp`（比較）後接 `je`（相等則跳）或 `jne`（不相等則跳）。`cmp` 不改變被比較的數，只留下標誌，條件跳轉指令根據標誌決定是否改變 `rip`，這樣就實作出「如果條件成立就執行另一區塊」的邏輯。
3. `call 函數位址` 會先將「call 下一條指令」的位址壓入 stack（當作回傳位址），再跳到函數開頭執行；函數結束時 `ret` 從 stack 彈出那個回傳位址，跳回去繼續執行。因此 `call` 與 `ret` 成對，stack 上的回傳位址就是 `ret` 知道要回哪裡的依據。
</details>

### 5. 完成勾選框

- [ ] Lesson 33 組合語言入門（mov、cmp、jmp、call）已完成

---


[← 上一課：Lesson 32 程式怎麼跑的](unit7-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 34 ELF / PE 檔案結構 →](unit7-lesson3.html)
