---
layout: page
title: "Lesson 30：程式怎麼跑的（CPU、暫存器、記憶體、stack/heap）"
---


### 1. 概念講解

寫了一段 C 程式後，編譯成執行檔，雙擊執行，電腦到底怎麼「跑」起來？簡單來說，CPU 是大腦，負責一條條執行指令；記憶體是工作檯，用來存放程式與資料；暫存器則是 CPU 裡最快、最小的幾個「專用記憶格」，用來暫存正在處理的數字或位址。生活例子像餐廳：CPU 是廚師，暫存器是廚師手邊的砧板與小碗（隨手可及、最快），記憶體是整個廚房與冷藏庫（較大但取用較慢）。執行檔被載入記憶體後，會被切成幾個「段」（segment），各自負責不同工作：`.text` 段放編譯後的機器碼（CPU 讀取執行，通常不寫入）、`.data` 段放已初始化的全域變數，heap 是程式執行中動態申請的記憶體（像 malloc 請到的空間），stack 則是函式呼叫用的區塊，像疊盤子一樣，後進先出（LIFO）。

暫存器在 x86-64 中常見的有幾個：`rax` 常用來存放運算結果或函式回傳值；`rbx` 是底層基址暫存器，常當一般用途暫存；`rcx` 常當計數器（迴圈次數）；`rdx` 常用於乘除法或 I/O 指令的第二個暫存；`rsp` 是 stack 指標，永遠指向 stack 最頂端（目前可用的位置）；`rbp` 是基底指標，標示目前 stack frame 的底部，方便找區域變數；`rip` 是指令指標，指著「下一條要執行的機器碼位址」，CPU 每執行一條就會把 `rip` 往後移動。當函式被呼叫時，CPU 會把「回傳後要回到哪裡繼續執行」的位址（return address）存進 stack，這就是為什麼 stack 被稱為「疊盤子」：呼叫函式就壓入一疊盤子（新增 stack frame），函式結束就移除一疊盤子（彈出 stack frame），回傳位址就在最上方的盤子底下，讓 CPU 知道回去哪裡繼續。

stack 與 heap 的差別可以用一個簡單想像：stack 是「固定大小、自動管理、後進先出」的疊盤子，函式進出時自動增減；heap 是「大池子、需手動申請與釋放（malloc/free）、任意位置都可取用」的空間。因為 stack 自動管理，速度快但空間有限，放太深會 overflow（疊盤子疊太高倒了）；heap 空間大但需程式自己負責，忘記釋放會造成 memory leak（記憶體洩漏）。了解這些能幫助你後續看組合語言時，知道變數存在哪裡、函式呼叫如何傳參數、以及為什麼某些漏洞（例如 buffer overflow）能蓋過 return address 並劫持程式流程。

### 2. 指令範例（Arch Linux）

檢查目前 CPU 架構與指令集：

```bash
uname -m
lscpu | head -20
```

建立一個小 C 程式，印出區域變數（stack）、全域變數（.data）與 heap 記憶體的位址，讓你直覺看到 stack/heap/.data 的分佈：

```c
#include <stdio.h>
#include <stdlib.h>

int global_var = 42; /* .data 段 */

void show_addresses(void) {
    int stack_var = 7;               /* stack */
    int *heap_var = malloc(sizeof(int)); /* heap */
    *heap_var = 99;

    printf("全域變數 (.data) 位址: %p\n", (void *)&global_var);
    printf("區域變數 (stack) 位址: %p\n", (void *)&stack_var);
    printf("動態配置 (heap) 位址: %p\n", (void *)heap_var);

    free(heap_var);
}

int main(void) {
    show_addresses();
    return 0;
}
```

用 gcc 編譯（加上 `-g` 方便後續用 GDB 查看）：

```bash
gcc -g -o show_addr show_addr.c
```

執行程式，觀察三種記憶體位址的數值大小關係：

```bash
./show_addr
```

用 GDB 查看 main 函數的組合語言與暫存器（執行到 main 後暫停）：

```bash
gdb ./show_addr
```

在 GDB 中設定斷點於 main，執行後查看 rip、rsp、rbp：

```gdb
break main
run
info registers rip rsp rbp
```

查看目前行對應的組合語言指令：

```gdb
disassemble main
```

單步執行一條指令並觀察暫存器變化：

```gdb
stepi
info registers rip rsp rbp
```

退出 GDB：

```gdb
quit
```

用 objdump 反組譯執行檔，看到 `.text` 段的機器碼指令：

```bash
objdump -d -M intel ./show_addr | grep -A 30 '<main>:'
```

查看執行檔的各段區塊（包括 `.text`、`.data`）：

```bash
readelf -S ./show_addr
```

### 3. 講義後作業

**概念驗證題**

1. CPU 執行指令時，`rip` 暫存器的作用是什麼？它在每條指令執行後會怎麼變化？
2. stack 與 heap 在「管理方式」與「生命週期」上的最大差別是什麼？
3. 函式被呼叫時，return address 通常存放在哪裡？這對理解 buffer overflow 為何危險有什麼幫助？

**對應練習**

- 編譯上方 `show_addr.c`，執行多次，比較 stack 與 heap 位址的大小關係，並嘗試解釋為什麼。
- 用 GDB 執行該程式，在 `main` 下斷點，觀察 `rip`、`rsp`、`rbp` 三個暫存器的值，並單步執行幾條指令看它們如何變化。
- 在 crackmes.one 找一個難度標記為「Very Easy」的 x86-64 crackme，只使用 `file`、`strings` 與 `objdump -d` 靜態觀察，嘗試找出主迴圈與比較邏輯所在；僅記錄分析方法，不尋找或公開完整密碼。

### 4. 分級提示

**提示一**：`rip` 指著下一條要執行的機器碼位址，CPU 每取出一條指令後會將 `rip` 指向下一條；分支或呼叫指令會直接修改 `rip` 到新位址。

**提示二**：stack 是自動管理、後進先出的區塊，函式呼叫時壓入新 frame、結束時彈出；heap 則需程式主動申請（malloc）與釋放（free），生命週期由程式控制。return address 存在 stack 上，若能蓋過它就能改變程式執行流程。

<details>
<summary>參考作答（點擊展開，不含完整 crackme 密碼）</summary>

1. `rip`（指令指標）儲存下一條要執行的機器碼位址；CPU 取出並執行該條指令後，`rip` 會自動前移到下一條指令，遇到跳轉或函式呼叫則會直接改寫為新位址。
2. stack 由 CPU/編譯器自動管理，函式進出自動增減，後進先出，速度快但空間有限；heap 需程式手動申請與釋放，空間較大但若忘記釋放會造成記憶體洩漏。
3. return address 存放在 stack 上，屬於目前函式的 stack frame。若輸入資料超過緩衝區大小並蓋過 stack 上的 return address，函式結束返回時 CPU 會跳到攻擊者控制的位址，這就是 buffer overflow 攻擊的基本原理。
</details>

### 5. 完成勾選框

- [ ] Lesson 30 程式怎麼跑的（CPU、暫存器、記憶體、stack/heap）已完成

---



[← 上一課：Lesson 29 Natas 29-33（Perl / PHP 內部）](unit6-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 31 組合語言入門 →](unit7-lesson2.html)
