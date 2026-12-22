---
layout: page
title: "Lesson 37：Pwn 是什麼（記憶體漏洞、pwntools 環境）"
---

### 1. 概念講解

Pwn 是 CTF 裡的一大類題目，簡單來說就是「利用程式的記憶體錯誤，讓程式做出它原本不該做的事」。例如讓一個本來只會印「歡迎光臨」的程式，反而印出隱藏的旗標（flag），或是執行我們指令。這之所以可能，是因為很多程式在處理記憶體時不夠小心，比如沒有檢查輸入的長度就直接複製到記憶體裡，就會造成「緩衝區溢位」（buffer overflow），把多出來的資料蓋過旁邊重要的資料，其中就包括函式結束後要回去哪裡的「返回位置」。攻擊者就可以精準地蓋掉返回位置，讓程式跳到攻擊者控制的程式碼去執行。

這一課只講概念與環境準備，不會直接攻擊別人的電腦或伺服器。練習範圍限於自己編寫的小程式，或是公開練習平台（如 picoCTF）提供的題目。常見誤解是以為 Pwn 需要很深的作業系統原理，其實入門只要知道「程式把資料存在記憶體裡、記憶體有位址、函式結束會回到紀錄的位置」這幾個基本觀念就足夠。學校只教 C++ 的讀者不需要擔心，C++ 也是編譯成機器碼執行，記憶體配置的方式跟這裡講的非常類似，所以你已經有基礎了。

跟 CTF 的關係很直接：Pwn 題目通常給你一個執行檔或一個可以連線的伺服器，你的目標是找出記憶體漏洞、構造特殊輸入，最終讓程式把 flag 印出來或給你一個可以執行指令的終端機。這一課會幫你安裝 pwntools，這是 Python 撰寫的 Pwn 分析與攻擊輔助工具集，可以自動化連線、傳送資料、與處理回應，讓你不需要手動一個個按指令。

這一課的練習全部在自己的電腦上進行，編譯自己的 C 程式，觀察它的行為，不會去掃描或攻擊任何真實網路上的系統。

### 2. 指令與工具

安裝 Python 與 pwntools（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S python3 python-pip
pip3 install pwntools
```

pwntools 是以 Python 撰寫的 Pwn 工具集，安裝後就可以在 Python 腳本裡使用它連線、送資料、收回應，適合自動化處理 Pwn 題目。

準備一個最簡單的 C 範例程式（pwn_intro.c），它會印出一個訊息並結束，用來當作我們練習觀察的目標：

```c
#include <stdio.h>

void secret() {
    printf("這是不應該被輕易呼叫的秘密函式。\n");
}

int main() {
    printf("歡迎來到 Pwn 入門練習。\n");
    printf("輸入什麼都會被回應：");
    char buf[32];
    fgets(buf, sizeof(buf), stdin);
    printf("你輸入了：%s\n", buf);
    return 0;
}
```

編譯這個範例程式，不加任何保護機制，方便我們後續觀察：

```bash
gcc -o pwn_intro pwn_intro.c -fno-stack-protector -no-pie -z execstack
```

用 file 指令檢查執行檔類型與是否有保護機制：

```bash
file ./pwn_intro
```

直接執行範例程式，輸入一些文字觀察它的正常行為：

```bash
./pwn_intro
```

寫一個小 Python 腳本（pwn_test.py），用 pwntools 連線到本機執行的程式並傳送資料：

```python
from pwn import *
p = process('./pwn_intro')
p.sendline(b'AAAABBBBCCCCDDDD')
print(p.recvall())
p.close()
```

執行這個 Python 腳本，確認 pwntools 能正常啟動程式、送資料與收回應：

```bash
python3 pwn_test.py
```

這些練習都在自己的電腦上跑自己的程式，不涉及任何真實系統或他人資源。

### 3. 作業

編譯上方 `pwn_intro.c`，用 `file` 檢查它的類型與保護狀態，記錄下輸出。直接執行並輸入不同長度的文字，觀察程式是否正常回應，不嘗試蓋過任何資料。

用 `strings` 掃描 `pwn_intro`，找出其中的字串（例如「歡迎來到 Pwn 入門練習」與「這是不應該被輕易呼叫的秘密函式」），確認程式裡有哪些可見資訊，這是靜態分析的第一步。

寫一個 Python 腳本用 pwntools 啟動 `pwn_intro`，傳送一組已知資料（例如你的名字），印出程式回應，確認自動化連線與傳送資料能正常運作。

前往 picoCTF 尋找難度較低的 Pwn 入門題目（例如標記為「Binary Exploitation」且難度為「Beginner」的題），只閱讀題目描述與下載附件，嘗試用 `file` 與 `strings` 初步觀察，不嘗試取得 flag 或攻擊伺服器。

### 4. 分級提示

**提示一**：Pwn 的核心是找到程式記憶體處理的疏失，先用 `file` 與 `strings` 觀察執行檔，再自己編譯小程式練習輸入與回應，不要直接去碰真實系統。

**提示二**：安裝 pwntools 後，用 `process('./程式名稱')` 可以在 Python 裡啟動自己的執行檔，搭配 `sendline` 傳送資料、`recvall` 收回應，就能自動化做簡單的互動練習。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. `file` 會顯示執行檔類型（如 ELF 64-bit）以及是否有「statically linked」或去除符號等資訊；這裡我們刻意關閉保護機制，所以 file 不會顯示強化過的標記，適合初學觀察。
2. `strings` 能把執行檔中可讀的文字字串印出來，包括程式裡印出的訊息，方便先知道程式內部有哪些功能字串，而不需要反組譯。
3. pwntools 的 `process` 用來啟動本機程式，`sendline` 傳送一行資料，`recvall` 把程式輸出全部讀取，最後記得用 `close` 結束程序，避免殘留行程。
</details>

### 5. 完成勾選框

- [ ] Lesson 37 Pwn 是什麼（記憶體漏洞、pwntools 環境）已完成

---

[← 上一課：Lesson 36 加密 exe 實戰（連網驗證怎麼看）](unit7-lesson7.html) | [回課程目錄](../index.html) | [下一課：Lesson 38 Stack 與 return address（函式呼叫怎麼存返回位置） →](unit8-lesson2.html)
