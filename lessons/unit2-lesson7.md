---
layout: page
title: "Lesson 12：逃脫受限 shell（Bandit 25-27）"
---

### 1. 概念講解

受限 shell（restricted shell，例如 rbash）就像是「被關在一間只能開幾扇門的房間」：你能執行的指令被系統限定，不能隨意切換目錄，也不能隨意修改環境變數。
這不是為了讓使用者不方便，而是為了降低風險，讓每個帳號只能做特定的工作，避免誤操作或被入侵後破壞整台機器。
為什麼會有受限 shell？系統管理員會把某些帳號設成受限 shell，好讓使用者只能執行允許的指令，減少被攻擊的面積。
如果一個帳號只需要跑幾個指定程式，就沒有必要給它完整的 shell 權限。
但這裡有一個盲點：有些程式（像 vim、less、more、man）本身可以在內部呼叫外部指令。
這些程式就像房間裡的「隱藏窗戶」，攻擊者或解題者可以透過它們繞過受限 shell 的限制，跑出一般 shell，取得更高權限。
這就是「逃脫受限 shell」的核心思路。
生活例子：想像你被安排在一間只能看書不能亂動的圖書館，但圖書館裡有一台電腦，而電腦裡又能開啟終端機；這台電腦就是那個「窗戶」。
你在書架間受限，但透過電腦可以出門。
常見誤解一：「受限 shell 就是完全不能執行任何指令。」其實不是，它只是限制了部分危險操作，許多一般指令仍可使用。
常見誤解二：「只有 vim 能逃脫受限 shell。」其實 less、more、man、find、awk 等內部能呼叫外部指令的程式，都可能成為逃脫路徑。
在 CTF 中，這個概念常出現在權限提升（Privilege Escalation）或受限環境關卡。
例如 Bandit 25-27 就讓你練習從受限 shell 脫出並取得下一關密碼。
理解「哪些程式能呼叫外部指令」，是解這類關卡的關鍵。
這能幫助你從受限環境中取得更高權限，進入下一關。

### 2. 指令範例（Arch Linux）

```bash
vim somefile
```
用 vim 開啟檔案，進入後可在命令模式下執行外部指令。

```bash
:!bash
```
在 vim 內執行外部的 bash，嘗試跳出受限環境。

```bash
:set shell=/bin/bash
```
把 vim 內部使用的 shell 指定為 /bin/bash，為後續開啟 shell 做準備。

```bash
:shell
```
在 vim 內直接開啟一個互動式 shell。

```bash
less somefile
```
用 less 開啟檔案，less 內部也能執行外部指令。

```bash
!bash
```
在 less 內執行外部 bash，有機會取得一般 shell。

### 3. 講義後作業

閱讀完「概念講解」，嘗試回答下列問題並實作練習。

**概念驗證題**

Q1. 受限 shell 的主要限制是什麼？
A. 不能讀取檔案　B. 只能執行系統允許的指令，不能自由切換目錄或修改環境變數　C. 不能連網　D. 不能使用鍵盤

Q2. 在 vim 內，哪個指令可以執行外部 shell？

**Bandit 對應挑戰**

完成 Bandit 25 到 Bandit 27，嘗試從受限 shell 脫出並取得下一關密碼。

> 延後註記：這部分作業「先不用做，等 Lesson 9 再回來處理」。

### 4. 分級提示與參考作答

提示一：受限 shell 限制了 cd、設定環境變數等操作，但 vim、less 等程式內部常可執行外部指令。

提示二：在 vim 內輸入 `:!bash` 或 `:shell`；在 less 內輸入 `!bash`，有機會跳出受限環境取得一般 shell。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。只能執行受限的指令集，無法自由切換目錄或修改環境變數。
Q2 答案：`:!bash` 或 `:shell`（在 vim 命令模式下）。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，嘗試以 vim/less 開啟任何可讀檔案，然後在內部執行外部 shell 脫出受限環境。
</details>

### 5. 完成勾選框

- [ ] 閱讀完「概念講解」，說明受限 shell 的主要限制是什麼。
- [ ] 在 Arch Linux 上嘗試 vim 的 `:!bash` 與 `:shell`，觀察是否能取得一般 shell。
- [ ] 試著在 less 內輸入 `!bash`，記錄結果。
- [ ] 完成 Bandit 25 到 Bandit 27 關卡。

---

[← 上一課：Lesson 11 排程任務、腳本與 PIN 爆破](unit2-lesson6.html) | [回課程目錄](../index.html) | [下一課：Lesson 13 Git 基礎操作 →](unit2-lesson8.html)
