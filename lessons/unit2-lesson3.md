---
layout: page
title: "Lesson 8：文字處理與編碼（Bandit 7-13）"
---


## 概念講解
文字處理就像整理雜貨清單：`grep` 篩選含關鍵字的列；`sort` 排序；`uniq` 去除連續重複（常搭配 `sort`）；`strings` 從二進位檔撈出可讀文字；`base64` 與 `ROT13` 把編碼文字還原成可讀內容。壓縮檔像包裹，`zcat`、`bzcat`、`tar` 拆開查看內容，多層包裹要一層層拆。

## Arch Linux 指令範例
```bash
grep "password" data.txt
sort data.txt | uniq
sort data.txt | uniq -d
strings binaryfile
echo "cGFzc3dvcmQ=" | base64 -d
echo "cvpbPGS" | tr 'A-Za-z' 'N-ZA-Mn-za-m'
zcat compressed.gz
tar -xvf archive.tar
```

## 作業

### 概念驗證題
Q1. 想找出檔案中出現兩次以上的「重複列」，應該用什麼？
A. `grep | sort`　B. `sort | uniq`　C. `sort | uniq -d`　D. `uniq | sort`

Q2. `base64 -d` 的作用是什麼？

### Bandit 關卡挑戰
完成 Bandit 7 到 Bandit 13，練習 grep/sort/uniq/strings/base64/ROT13 處理文字，並解開多層壓縮。

## 分級提示
提示一：`uniq` 只能處理「連續」重複，要先 `sort` 再 `uniq`；找重複列加 `-d`。
提示二：`base64 -d` 是解碼還原；`strings` 可從二進位檔撈出可讀文字；ROT13 可用 `tr` 做字母位移。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：C。`sort | uniq -d` 先排序，再只印出重複出現的列。
Q2 答案：將 base64 編碼的文字解碼回原始內容。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，嘗試將可疑檔案經過 `strings`、`base64 -d`、`tr` 處理，或用 `zcat` / `tar` 解開壓縮再檢查。
</details>

---

[← 上一課：Lesson 7 尋找檔案與判斷類型](unit2-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 9 SSH 金鑰與網路基礎 →](unit2-lesson4.html)
