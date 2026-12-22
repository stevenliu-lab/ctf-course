---
layout: page
title: "Lesson 38：Stack 與 return address（函式呼叫怎麼存返回位置）"
---

### 1. 概念講解

要理解 Pwn，先要理解函式是怎麼呼叫與結束的。當你的 C++ 程式呼叫一個函式時，電腦會在記憶體的「堆疊」（Stack）區域划出一塊空間，叫做「堆疊桟」（stack frame），用來放這個函式的區域變數、參數，以及最重要的一件事：函式執行完後要回到哪裡繼續，這就是「返回位置」（return address）。你可以把堆疊想像成一疊盤子，後放進去的先拿出來（後進先出，LIFO），函式呼叫就像放盤子，函式結束就像拿盤子。

堆疊是由高地址往低地址成長的，也就是新的資料會放在較小的位址。每個堆疊桟裡面，從上到下通常依序放的是區域變數、儲存的基底指標（saved frame pointer）、以及返回位置。區域變數離返回位置很近，這就是問題所在：如果程式沒檢查輸入長度，把太多資料寫進區域變數，就會往下蓋過儲存的基底指標，再蓋過返回位置。當函式結束要「回去」時，電腦會讀取被蓋過的返回位置，跳到錯誤的地方執行，甚至當機。

這一課只講「堆疊怎麼儲存返回位置」這個觀念，不會教你去改別人程式的返回位置或攻擊任何系統。練習用自己的 C 程式，搭配 gdb 查看記憶體配置，觀察函式呼叫時堆疊怎麼變化。常見誤解是以為堆疊很複雜，其實只要知道「區域變數、基底指標、返回位置」這三樣東西堆疊在一起，區域變數溢出就可能蓋掉返回位置，就夠入門了。

跟 CTF 的關係：Pwn 題目通常就是要你找到可以蓋掉返回位置的漏洞，然後把返回位置改成某個你想執行的函式位址，讓程式跳去印出 flag。理解堆疊結構是所有 Pwn 題的基礎，這一課打好根基，後面的緩衝區溢位與 ROP 才能看懂。

練習全部在自己的電腦上，編譯自己的程式，用 gdb 觀察自己的記憶體，不碰任何真實系統。

### 2. 指令與工具

準備一個帶函式呼叫的 C 範例程式（stack_demo.c），主函式呼叫另一個函式，讓我們觀察堆疊：

```c
#include <stdio.h>

void greet(char *name) {
    char buffer[16];
    int i = 0;
    for (i = 0; name[i] && i < 15; i++) {
        buffer[i] = name[i];
    }
    buffer[i] = '\0';
    printf("Hello, %s\n", buffer);
}

int main() {
    greet("CTF learner");
    printf("Back in main, program ends.\n");
    return 0;
}
```

編譯時加上 `-g` 產生偵錯資訊，方便 gdb 顯示行號與變數：

```bash
gcc -g -o stack_demo stack_demo.c -fno-stack-protector -no-pie
```

用 gdb 開啟程式，在 main 函式下斷點，觀察程式暫停時的狀態：

```bash
gdb ./stack_demo
```

```bash
break main
```

```bash
run
```

查看目前的堆疊指標（rsp）與基底指標（rbp），理解堆疊頂端在哪：

```bash
info registers rsp rbp
```

查看 main 函式的反組譯，找到呼叫 greet 之前與之後的指令，理解返回位置怎麼被存：

```bash
disassemble main
```

在 greet 函式下斷點，執行到 greet 時觀察它的堆疊桟：

```bash
break greet
```

```bash
continue
```

再次查看 rsp 與 rbp，比較 main 與 greet 兩個堆疊桟的位址差異：

```bash
info registers rsp rbp
```

離開 gdb：

```bash
quit
```

這些操作都在自己的電腦上跑自己的程式，只是觀察記憶體，不修改任何真實系統。

### 3. 作業

編譯 `stack_demo.c`，用 gdb 分別在 main 與 greet 下斷點，執行到 greet 時記錄 rsp 與 rbp 的位址，比較兩者差距，理解堆疊桟怎麼堆疊。

用 `disassemble` 看 greet 的組譯碼，找到 `call` 指令與函式結束前的 `ret` 指令，理解程式怎麼記住要回哪裡。

用 `info registers` 觀察 rip（指令指標），確認函式結束後 rip 會變成返回位置，回到 main 裡繼續執行。

修改 `stack_demo.c` 傳入一個比較長的名字（例如 30 個字元），觀察程式是否仍正常運作，體驗區域變數 buffer 只有 16 個位置時，輸入過長會發生什麼，不嘗試蓋過返回位置，只觀察現象。

前往 picoCTF 找一題與「記憶體」或「stack」相關的簡單入門題，只閱讀描述，嘗試用 file 與 strings 觀察附件，不取得 flag。

### 4. 分級提示

**提示一**：堆疊由高位址往低位址成長，每個函式呼叫會堆疊一個桟，裡面放區域變數、儲存的基底指標與返回位置，區域變數就在返回位置附近，溢出就可能蓋掉它。

**提示二**：在 gdb 裡用 `break` 下斷點、`run` 執行、`continue` 繼續、`info registers rsp rbp` 看堆疊指標、`disassemble` 看組譯碼，就能觀察函式呼叫與返回位置的變化。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. rsp 是堆疊指標，指向堆疊頂端；rbp 是基底指標，標誌目前堆疊桟的基準，兩者差距反映目前函式佔用的堆疊空間大小。
2. `call` 指令會把下一條指令的位址（返回位置）壓入堆疊，然後跳到目標函式；函式結束時 `ret` 會從堆疊彈出那個位址，跳回去繼續執行。
3. 區域變數 buffer 與返回位置在同一個堆疊桟內，buffer 溢出會往低位址寫入，依序蓋過儲存的 rbp 與返回位置，這就是後續緩衝區溢位漏洞的根源。
</details>

### 5. 完成勾選框

- [ ] Lesson 38 Stack 與 return address（函式呼叫怎麼存返回位置）已完成

---

[← 上一課：Lesson 37 Pwn 是什麼（記憶體漏洞、pwntools 環境）](unit8-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 39 Buffer overflow 入門（ret2win 實作） →](unit8-lesson3.html)
