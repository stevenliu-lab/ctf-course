---
layout: page
title: "Lesson 14：shell escape 脫出受限環境（Bandit 32-33）"
---


## 概念講解
shell escape 像是「從遊戲裡跑出來」：有些程式雖然只讓你做有限的動作，但內部呼叫的功能（例如編輯器、分頁器、man 頁面、awk）可以被利用來執行任意指令，從而跳出受限環境、讀取不該讀的檔案或取得更高權限。

## Arch Linux 指令範例
```bash
vim
:!cat /etc/bandit_pass/bandit33
less /etc/profile
!/bin/bash
awk 'BEGIN { system("/bin/bash") }'
find . -exec /bin/bash \;
```

## 作業

### 概念驗證題
Q1. shell escape 的核心觀念是什麼？
A. 從網路逃出 shell　B. 利用程式內部功能執行不該執行的指令，跳出受限環境　C. 刪除 shell 設定檔　D. 變更 shell 提示符號

Q2. 在 vim 內執行外部指令的前綴符號是什麼？

### Bandit 關卡挑戰
完成 Bandit 32 到 Bandit 33，練習 shell escape 脫出受限環境，取得最後一關密碼。

## 分級提示
提示一：vim、less、man、awk、find 等程式內部都能呼叫外部系統指令，這些常是 shell escape 的切入點。
提示二：在 vim 內用 `:!` 執行指令；在 awk 內用 `system()`；在 find 內用 `-exec`，都有機會執行 `/bin/bash` 或讀取密碼檔案。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。利用受限程式內部功能執行不該執行的指令，跳出受限環境。
Q2 答案：`!`（例如 `:!cat ...`）。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，嘗試用 vim/less/awk/find 等程式內建功能執行外部指令，讀取下一關的密碼檔案。
</details>

---

## 進度勾選框
- [ ] Bandit 0-4
- [ ] Bandit 4-7
- [ ] Bandit 7-13
- [ ] Bandit 13-17
- [ ] Bandit 17-21
- [ ] Bandit 21-25
- [ ] Bandit 25-27
- [ ] Bandit 27-32
- [ ] Bandit 32-33

---

> 建議學習節奏：每段概念先動手練習指令範例，再完成概念驗證題，最後挑戰對應 Bandit 關卡。卡住時先看提示一，仍無法解決再看提示二，最後參考摺疊區的解答方向，但不要直接複製 Bandit 密碼。

[← 上一課：Lesson 13 Git 基礎操作](unit2-lesson8.html) | [回課程目錄](../index.html) | [下一課：Lesson 15 HTTP 請求與回應 →](unit3-lesson1.html)
