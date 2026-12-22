---
layout: page
title: "Lesson 41：Format string 漏洞（%x 洩漏、%n 寫入）"
---

### 1. 概念講解

格式字串漏洞（format string vulnerability）發生在程式把使用者輸入直接當作 `printf` 這類函式的格式字串處理時。正確的用法是 `printf("%s", 使用者輸入)`，讓使用者輸入當作資料印出；錯誤的用法是 `printf(使用者輸入)`，讓使用者輸入當作格式指令。這時如果使用者輸入 `%x`，`printf` 會把堆疊上下一個參數當成十六進位印出來；如果輸入 `%n`，`printf` 會把「目前已經印出了多少個字元」這個數字，寫進堆疊上對應參數所指的記憶體位址。

這就很危險：攻擊者可以用 `%x` 一次次印出堆疊上的資料，洩漏 canary、函式位址或其他敏感資訊；也可以用 `%n` 把數字寫進任意記憶體位址，修改程式行為。例如把一個檢查是否授權的變數從 0 改成非零，就可能繞過檢查。這不需要緩衝區溢位，只需要一個沒做好檢查的 `printf`。

常見誤解以為 `%n` 可以直接寫入任意大數字，其實 `%n` 寫入的是「目前已印出的字元總數」，要寫入特定數值需要透過印出對應多的字元來配合，較為技術性，入門只要知道 `%n` 能寫入記憶體即可。另一個誤解是以為格式字串漏洞只有 `%x`，實際上 `%p`、`%s`、`%n`、`%hn` 等都有不同作用，這一課只介紹 `%x` 洩漏與 `%n` 寫入的概念。

這一課只講概念與觀察，練習用自己的程式故意寫出有格式字串漏洞的版本，用 `printf` 印出堆疊資料，不去攻擊任何真實系統。跟 CTF 的關係：格式字串題目常給你一個執行檔或伺服器，你要找出可以控制格式字串的輸入點，用 `%x` 洩漏 canary 或位址，再用 `%n` 修改關鍵變數，最終拿到 flag。這一課打好基礎，讓你認得這類漏洞的長相。

### 2. 指令與工具

準備一個有格式字串漏洞的 C 範例程式（fmt_vuln.c），使用者輸入直接被丟進 `printf` 作為格式字串：

```c
#include <stdio.h>
#include <string.h>

int main() {
    char input[64];
    printf("輸入內容：");
    fgets(input, sizeof(input), stdin);
    input[strcspn(input, "\n")] = '\0';
    printf(input);
    printf("\n結束。\n");
    return 0;
}
```

編譯此程式，關閉保護方便觀察：

```bash
gcc -o fmt_vuln fmt_vuln.c -fno-stack-protector -no-pie
```

正常執行，輸入普通文字觀察 `printf` 會原樣印出：

```bash
./fmt_vuln
```

輸入 `%x %x %x %x`，觀察 `printf` 會把堆疊上幾個位置的資料當成十六進位印出來，這就是洩漏記憶體的方式：

```bash
./fmt_vuln
```
（執行後輸入 `%x %x %x %x`）

安裝 pwntools（若尚未安裝）以便用 Python 自動化傳送格式字串：

```bash
pip3 install pwntools
```

寫一個 Python 腳本（fmt_test.py），用 pwntools 啟動程式並傳送 `%x` 組合，收回應觀察洩漏的資料：

```python
from pwn import *
p = process('./fmt_vuln')
p.sendline(b'%x %x %x %x %x')
print(p.recvall())
p.close()
```

執行腳本：

```bash
python3 fmt_test.py
```

這些練習都在自己的電腦上跑自己的程式，只觀察 `printf` 行為，不攻擊任何真實系統。

### 3. 作業

編譯 `fmt_vuln.c`，分別輸入一般文字、`%x`、`%x %x %x %x %x`、`%p %p %p`，觀察 `printf` 的輸出差異，記錄哪些輸入會印出堆疊上的十六進位資料。

用 Python 腳本搭配 pwntools 自動傳送 `%x` 組合，觀察程式回應，確認自動化可以洩漏堆疊資料。

嘗試輸入 `%s`，觀察程式是否嘗試把堆疊上某個位址當成字串印出，可能會導致當機，理解亂用格式指令的風險（只觀察，不刻意造成當機攻擊）。

前往 picoCTF 找一個與「format」相關的入門題目，只閱讀描述與觀察附件，不取得 flag 或攻擊伺服器。

### 4. 分級提示

**提示一**：格式字串漏洞是使用者輸入被當成 `printf` 的格式字串，`%x` 會把堆疊上的參數當十六進位印出（可洩漏資訊），`%n` 會把已印出的字元數寫進對應位址（可修改記憶體）。

**提示二**：用 `./程式` 輸入 `%x %x %x` 觀察是否印出堆疊十六進位；用 Python `pwntools` 的 `process` 與 `sendline` 自動傳送格式字串並用 `recvall` 收回應。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. `%x` 會從堆疊上取出下一個未被格式字串消耗的參數，以十六進位印出，重複多個 `%x` 可以逐格掃描堆疊，洩漏 canary、位址或其他資料。
2. `%n` 不會印東西，而是把「到目前為止已印出的字元數」寫入堆疊上對應參數所指的記憶體位址，這是格式字串漏洞可寫入記憶體的關鍵。
3. 正確寫法應該是 `printf("%s", input)`，讓使用者輸入當作資料；錯誤寫法是 `printf(input)`，讓使用者輸入當成格式指令，才會產生漏洞。
</details>

### 5. 完成勾選框

- [ ] Lesson 41 Format string 漏洞（%x 洩漏、%n 寫入）已完成

---

[← 上一課：Lesson 40 保護機制（canary、NX、PIE、ASLR、RELRO）](unit8-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 42 ROP 入門（gadget、ret2libc 概念） →](unit8-lesson6.html)
