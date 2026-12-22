---
layout: page
title: "Lesson 12：逃脫受限 shell（Bandit 25-27）"
---


## 概念講解
受限 shell（restricted shell，如 rbash）就像「被鎖在房間裡」，只能執行系統允許的指令，不能自由切換目錄或修改環境變數。但很多程式（例如 vim、less、more、man）內部又能呼叫外部指令，這些就是「窗戶」，可以用來逃出受限環境。

## Arch Linux 指令範例
```bash
vim somefile
:!bash
:set shell=/bin/bash
:shell
less somefile
!bash
```

## 作業

### 概念驗證題
Q1. 受限 shell 的主要限制是什麼？
A. 不能讀取檔案　B. 只能執行系統允許的指令，不能自由切換目錄或修改環境變數　C. 不能連網　D. 不能使用鍵盤

Q2. 在 vim 內，哪個指令可以執行外部 shell？

### Bandit 關卡挑戰
完成 Bandit 25 到 Bandit 27，嘗試從受限 shell 脫出並取得下一關密碼。

## 分級提示
提示一：受限 shell 限制了 cd、設定環境變數等操作，但 vim、less 等程式內部常可執行外部指令。
提示二：在 vim 內輸入 `:!bash` 或 `:shell`；在 less 內輸入 `!bash`，有機會跳出受限環境取得一般 shell。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。只能執行受限的指令集，無法自由切換目錄或修改環境變數。
Q2 答案：`:!bash` 或 `:shell`（在 vim 命令模式下）。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，嘗試以 vim/less 開啟任何可讀檔案，然後在內部執行外部 shell 脫出受限環境。
</details>

---

[← 上一課：Lesson 11 排程任務、腳本與 PIN 爆破](unit2-lesson6.html) | [回課程目錄](../index.html) | [下一課：Lesson 13 Git 基礎操作 →](unit2-lesson8.html)
