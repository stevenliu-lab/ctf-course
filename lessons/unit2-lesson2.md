---
layout: page
title: "Lesson 7：尋找檔案與判斷類型（Bandit 4-7）"
---


## 概念講解
`file` 是檔案的「身分證」，看內容判斷真實類型，不會被副檔名騙到。`find` 是「搜尋引擎」，可依條件尋找：只找一般檔案、有讀取權限、大小在某範圍、或屬於某個使用者。生活上就像找書：知道在哪一層、只有你能拿、厚度在 100-200 頁之間，就能快速定位。

## Arch Linux 指令範例
```bash
file somefile
find . -type f
find . -type f -readable
find . -type f -size +1000c
find / -user bandit5 -type f 2>/dev/null
```

## 作業

### 概念驗證題
Q1. `file` 主要判斷什麼？
A. 檔案擁有者　B. 檔案內容的真實類型　C. 建立時間　D. 讀寫權限

Q2. 想找出目前目錄下所有「你有讀取權限」的一般檔案，應該用哪個 find 參數組合？

### Bandit 關卡挑戰
完成 Bandit 4 到 Bandit 7，搭配 `file` 與 `find` 尋找隱藏的下一關密碼檔案。

## 分級提示
提示一：`file` 不看副檔名，只看內容判斷類型；`find` 用 `-type f` 限定只找一般檔案。
提示二：尋找特定權限或擁有者的檔案，可加 `-readable`、`-user <名稱>`；錯誤訊息可用 `2>/dev/null` 隱藏。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。`file` 根據檔案內容判斷真實類型。
Q2 答案：`find . -type f -readable`。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，先用 `file` 判斷可疑檔案類型，再用 `find` 依權限或擁有者縮小範圍。
</details>

---

[← 上一課：Lesson 6 特殊檔名與隱藏檔](unit2-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 8 文字處理與編碼 →](unit2-lesson3.html)
