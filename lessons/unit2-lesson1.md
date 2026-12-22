---
layout: page
title: "Lesson 6：特殊檔名與隱藏檔（Bandit 0-4）"
---


## 概念講解
檔名以 - 開頭時，cat 會以為那是選項，不是檔名。就像信封寫「-重要信」郵差不敢送，要在檔名前加 `./` 讓它變成路徑，或用 `--` 告訴指令「後面都是檔名」。隱藏檔就像抽屜底層的舊文件，檔名以 `.` 開頭，`ls` 預設不顯示，要加 `-a` 才會現形。

## Arch Linux 指令範例
```bash
ls -a
cat readme
cat ./-secret
cat -- -secret
cat "file with spaces"
```

## 作業

### 概念驗證題
Q1. 想讀取檔名為 `-flag` 的檔案，下列哪個正確？
A. `cat -flag`　B. `cat ./-flag`　C. `cat -- -flag`　D. B 與 C 都對

Q2. `ls` 預設不會顯示哪類檔案？

### Bandit 關卡挑戰
完成 Bandit 0 到 Bandit 4，依序登入每一關並取得下一關密碼。

## 分級提示
提示一：檔名以 - 開頭時，加 `./` 當路徑，或用 `--` 分隔選項與檔名。
提示二：隱藏檔名以 `.` 開頭，`ls` 需加 `-a` 才會列出。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：D。`cat ./-flag` 把 `-flag` 當路徑；`cat -- -flag` 用 `--` 告訴 cat 後面全是檔名。
Q2 答案：以 `.` 開頭的隱藏檔。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，先用 `ls -a` 列出全部檔案（含隱藏檔），再用 `cat` 逐一讀取尋找下一關密碼。
</details>

---

[← 上一課：Lesson 5 綜合實作](unit1-lesson5.html) | [回課程目錄](../index.html) | [下一課：Lesson 7 尋找檔案與判斷類型 →](unit2-lesson2.html)
