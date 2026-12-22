---
layout: page
title: "Lesson 14：shell escape 脫出受限環境（Bandit 32-33）"
---


### 1. 概念講解

shell escape 的簡單結論是：有些程式雖然只讓你執行有限的動作，但它們內部呼叫的功能（例如編輯器、分頁器、man 頁面、awk）可以被利用來執行任意指令，從而跳出受限環境、讀取不該讀的檔案或取得更高權限。

生活例子就像「遊戲機裡的隱藏指令」：你只被允許玩一個特定遊戲，但遊戲內的設定選單或說明頁其實可以呼叫作業系統，讓你繞過遊戲限制，直接操作電腦。

另一個例子像圖書館的查詢電腦，原本只能查詢書籍，但如果查詢介面允許你開啟檔案或執行指令，你就能繞過「只能查書」的限制，看到不該看的資料。

為什麼會發生 shell escape？因為許多程式在內部會呼叫系統功能，例如 vim 可以執行外部指令（:!）、less 可以啟動 shell（!）、awk 可以呼叫 system()、find 可以執行 -exec /bin/bash。

這些功能原本是為了方便使用者，但若在受限環境中（例如只給你一個受限的 shell 或只能執行特定程式），攻擊者就能利用這些內建功能，執行沒有被限制的指令，從而「逃出」受限環境。

常見誤解一：shell escape 必須要有 root 權限才能做。錯誤，shell escape 只是利用程式內建功能執行指令，不一定需要 root，重點在於跳出受限環境。

常見誤解二：只有 vim 跟 less 能做 shell escape。錯誤，任何內部能呼叫系統指令的程式都可能是切入點，例如 man、more、awk、find，甚至 nmap 或 sqlite 的互動模式。

跟 CTF 的關係：在 Bandit 32-33 關卡中，你會進入一個受限的 shell，只能執行有限的指令，但下一關的密碼檔案在受限環境外。

你需要利用 shell escape，從受限程式內執行外部指令來讀取密碼，這正是這一課要練習的核心技能。


### 2. 指令範例（Arch Linux）

在 vim 內執行外部指令，這裡用 cat 讀取檔案內容作為示範：

```bash
vim
:!cat /etc/bandit_pass/bandit33
```
這條指示 vim 執行外部的 cat 指令，讓你從編輯器內部跳出，查看原本受限環境看不到的檔案內容。

在 less 分頁器內啟動 shell：

```bash
less /etc/profile
!/bin/bash
```
進入 less 後按 `!` 可執行 shell 指令，這裡示範如何從分頁器內啟動一個新的 bash，繞過受限環境。

用 awk 執行系統指令：

```bash
awk 'BEGIN { system("/bin/bash") }'
```
awk 的 system() 函數可執行外部程式，這裡用來啟動 /bin/bash，顯示一般文字處理工具也可能成為逃脫切入點。

用 find 執行指令：

```bash
find . -exec /bin/bash \;
```
find 的 -exec 會對每個找到的檔案執行指令，這裡示範直接啟動 /bin/bash，說明檔案搜尋工具同樣可被利用執行任意指令。


### 3. 講義後作業

概念驗證題：

Q1. shell escape 的核心觀念是什麼？
A. 從網路逃出 shell　B. 利用程式內部功能執行不該執行的指令，跳出受限環境　C. 刪除 shell 設定檔　D. 變更 shell 提示符號

Q2. 在 vim 內執行外部指令的前綴符號是什麼？

Bandit 關卡挑戰：

完成 Bandit 32 到 Bandit 33，練習 shell escape 脫出受限環境，取得最後一關密碼。

> 延後註記：較複雜的受限 shell 建構與組合式逃脫技巧先不用做，等 Lesson 9 再回頭練習，這裡只需先掌握 vim、less、awk、find 等常見程式的 shell escape 即可。


### 4. 分級提示與參考作答

提示一：vim、less、man、awk、find 等程式內部都能呼叫外部系統指令，這些常是 shell escape 的切入點。

提示二：在 vim 內用 `:!` 執行指令；在 awk 內用 `system()`；在 find 內用 `-exec`，都有機會執行 `/bin/bash` 或讀取密碼檔案。

<details><summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。利用受限程式內部功能執行不該執行的指令，跳出受限環境。
Q2 答案：`!`（例如 `:!cat ...`）。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，嘗試用 vim/less/awk/find 等程式內建功能執行外部指令，讀取下一關的密碼檔案。
</details>


### 5. 完成勾選框

- [ ] Lesson 14 shell escape 脫出受限環境（Bandit 32-33）已完成

---

[← 上一課：Lesson 13 Git 基礎操作](unit2-lesson8.html) | [回課程目錄](../index.html) | [下一課：Lesson 15 HTTP 請求與回應 →](unit3-lesson1.html)
