---
layout: page
title: "Lesson 42：ROP 入門（gadget、ret2libc 概念）"
---

### 1. 概念講解

前一課學過 NX 保護會讓堆疊區不可執行，這樣即使攻擊者把 shellcode 寫進堆疊，跳過去執行也會被作業系統阻止。ROP（Return-Oriented Programming，導向返回的編程）就是為了繞過 NX 而出現的技巧。ROP 的核心觀念是「不需要寫新的程式碼，只重複利用程式本身已有的小片段」。這些片段的結尾都是一個 `ret` 指令，所以被稱為「gadget」（小工具）。攻擊者把很多個 gadget 的位址依序排好，當函式結束跳到第一個 gadget，執行完後又碰到 `ret` 跳到第二個，像串珠子一樣串起一連串操作，最終達成想要的效果，例如呼叫 `system("/bin/sh")`。

這一課只介紹 gadget 與 ret2libc 的概念，不會實際撰寫完整 ROP 鏈或攻擊任何系統。ret2libc 是 ROP 最經典的應用：不寫 shellcode，而是把返回位置改成標準 C 函式庫（libc）裡已有的函式位址，例如 `system`，並準備好參數（例如 `"/bin/sh"` 字串的位址），讓程式跳進去執行。因為 `system` 是程式已經連結的函式庫裡的正當程式碼，在 NX 開啟的情況下也能執行。

常見誤解以為 ROP 必須寫很複雜的組合語言，其實入門只要知道「gadget 是以 ret 結尾的短片段、把幾個 gadget 位址排成鏈、ret2libc 是呼叫 libc 已有的 system」就夠理解概念了。另一個誤解以為所有位址都固定，但開啟 ASLR/PIE 後 libc 位址會隨機化，ret2libc 必須先洩漏某個 libc 函式位址，再算出 system 的位址，這涉及較進階的步驟，這一課只聽概念。

練習用自己的程式，用 `objdump` 或 `readelf` 找出函式位址，了解 gadget 的存在，全部在本機進行。跟 CTF 的關係：開啟 NX 的 Pwn 題目通常需要 ROP 或 ret2libc，理解這個概念能幫你讀懂題目解法與 writeup。

### 2. 指令與工具

準備一個呼叫標準函式庫的 C 範例程式（rop_demo.c），讓我們觀察 libc 函式的存在：

```c
#include <stdio.h>
#include <stdlib.h>

void unused_function() {
    printf("這個函式平常不會被呼叫。\n");
}

int main() {
    printf("ROP 入門範例程式。\n");
    system("echo 這是 system 呼叫的範例輸出");
    return 0;
}
```

編譯此程式（預設會連結 libc）：

```bash
gcc -o rop_demo rop_demo.c
```

用 `objdump` 查看 `unused_function` 的位址，這是程式內已有的程式碼片段：

```bash
objdump -d ./rop_demo | grep -A 8 '<unused_function>:'
```

用 `readelf` 查看程式連結的動態函式庫，確認有連結 libc（裡面有 system 等函式）：

```bash
readelf -d ./rop_demo | grep -i needed
```

用 `objdump` 尋找以 `ret` 結尾的短指令片段（gadget），這只是示範怎麼找，不會實際組裝 ROP 鏈：

```bash
objdump -d ./rop_demo | grep 'ret' | head -20
```

用 `strings` 找出執行檔內可讀字串，確認有哪些可見資訊：

```bash
strings ./rop_demo
```

這些操作都在自己的電腦上觀察自己的程式，不修改任何真實系統。

### 3. 作業

編譯 `rop_demo.c`，用 `objdump` 找出 `unused_function` 與 `main` 的位址，記錄下來。

用 `readelf -d` 確認程式連結了哪些動態函式庫，理解 libc 是否被連結。

用 `objdump` 與 `grep 'ret'` 觀察程式內有哪些以 ret 結尾的指令片段，體感什麼是 gadget（不組裝攻擊）。

用 `strings` 掃描執行檔，找出其中的字串，理解程式內容有哪些可見資訊。

前往 picoCTF 找一個標記為「ROP」或「ret2libc」的入門題目，只閱讀描述，嘗試用 file 與 strings 觀察附件，不取得 flag 或攻擊伺服器。

### 4. 分級提示

**提示一**：ROP 不寫新程式碼，只把程式本身已有、以 ret 結尾的短片段（gadget）位址排成串，依序跳轉執行；ret2libc 則是直接跳到 libc 已有的 system 等函式，繞過 NX 不可執行堆疊的限制。

**提示二**：用 `objdump -d ./程式` 找函式位址與 ret 結尾的片段，用 `readelf -d` 確認有連結 libc，用 `strings` 看可讀字串，這些都是靜態觀察工具，不會攻擊任何系統。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. Gadget 是程式裡已存在、以 `ret` 指令結尾的短指令序列，ROP 把多個 gadget 位址排成「ROP 鏈」，每個 gadget 執行完再碰到 `ret` 就跳到下一個，像串珠子。
2. ret2libc 是把返回位置改成 libc 裡的 `system` 函式位址，並準備好參數（例如 `"/bin/sh"`），讓程式執行 system，不需要自己寫 shellcode，也能在 NX 開啟時運行。
3. 開啟 ASLR/PIE 後 libc 載入位址會隨機化，所以 ret2libc 必須先洩漏某個 libc 函式的實際位址，再根據偏移計算 system 的位址，這屬較進階的步驟。
</details>

### 5. 完成勾選框

- [ ] Lesson 42 ROP 入門（gadget、ret2libc 概念）已完成

---

[← 上一課：Lesson 41 Format string 漏洞（%x 洩漏、%n 寫入）](unit8-lesson5.html) | [回課程目錄](../index.html) | [下一課：Lesson 43 編碼不是加密（Base64、hex、ROT13） →](unit9-lesson1.html)
