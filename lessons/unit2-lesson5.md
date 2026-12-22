---
layout: page
title: "Lesson 10：比較差異、提權與監聽（Bandit 17-21）"
---


## 概念講解
`diff` 像是「比對兩張單」，找出兩個檔案哪幾行不同，常用來發現被修改過的設定檔或隱藏資訊。setuid 像是「借用別人的身分證」：程式設定 setuid 後，一般使用者執行時會擁有檔案擁有者（通常是 root）的權限，這就是提權的常見途徑。開 listener（監聽器）就像「等電話」，用 `nc -l` 在本機開啟埠等待連線，接收遠端傳來的資料。

## Arch Linux 指令範例
```bash
diff file1.txt file2.txt
ls -l /usr/bin/someprogram
/usr/bin/someprogram
nc -l -p 1234
nc localhost 1234
```

## 作業

### 概念驗證題
Q1. `diff` 的主要用途是什麼？
A. 刪除檔案　B. 比較兩個檔案的內容差異　C. 壓縮檔案　D. 變更檔案擁有者

Q2. setuid 位元設定後，一般使用者執行該程式會以誰的身分運行？

### Bandit 關卡挑戰
完成 Bandit 17 到 Bandit 21，練習 diff 比較差異、利用 setuid 程式提權、開 listener 監聽連線。

## 分級提示
提示一：`diff` 印出兩個檔案不同的列，常用來發現被竄改或隱藏的內容。
提示二：setuid 程式會以檔案擁有者（通常是 root）身分執行；`ls -l` 權限欄位出現 `s` 即代表有 setuid。`nc -l -p <port>` 可在本機開啟監聽埠。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。比較兩個檔案內容差異。
Q2 答案：以檔案擁有者（通常是 root）的身分運行。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，用 `diff` 比對兩個類似檔案，找出 setuid 程式後直接執行，並用 `nc -l` 在本機開啟監聽埠等待連線。
</details>

---

[← 上一課：Lesson 9 SSH 金鑰與網路基礎](unit2-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 11 排程任務、腳本與 PIN 爆破 →](unit2-lesson6.html)
