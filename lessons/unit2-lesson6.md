---
layout: page
title: "Lesson 11：排程任務、腳本與 PIN 爆破（Bandit 21-25）"
---


## 概念講解
`cron` 像是「行事曆提醒」，讓電腦在指定時間自動執行指令，例如每天晚上備份資料。`crontab` 是編輯這個排程表的指令。shell script 像是「食譜」，把一串指令寫成檔案，一次執行就能完成多個步驟。PIN 爆破就像「試組合鎖密碼」，從 0000 試到 9999，總有一組會打開；用迴圈自動嘗試比人工逐個輸入快得多。

## Arch Linux 指令範例
```bash
crontab -l
crontab -e
cat > myscript.sh << 'EOF'
#!/bin/bash
echo "Hello, Bandit"
EOF
chmod +x myscript.sh
./myscript.sh
for i in {0000..9999}; do echo "Trying $i"; done
```

## 作業

### 概念驗證題
Q1. `crontab -l` 的作用是什麼？
A. 刪除所有排程　B. 列出目前使用者的 cron 排程　C. 鎖定 crontab 檔案　D. 顯示系統時間

Q2. shell script 檔案要能被直接執行，需要加上什麼權限？

### Bandit 關卡挑戰
完成 Bandit 21 到 Bandit 25，練習 cron 排程、寫 shell script、以及用迴圈爆破 PIN 碼取得下一關密碼。

## 分級提示
提示一：`crontab -l` 列出排程，`crontab -e` 編輯排程；shell script 需要 `chmod +x` 加上執行權限並以 `./` 執行。
提示二：PIN 爆破可用 `for` 迴圈逐一嘗試，搭配 `nc` 將每個 PIN 傳送給伺服器，觀察回應判斷是否正確。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。列出目前使用者的 cron 排程。
Q2 答案：執行權限（x），通常用 `chmod +x` 加上，並以 `./script.sh` 執行。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，先檢查 crontab 是否有自動執行的任務，寫 shell script 自動化重複動作，並用迴圈嘗試 PIN 組合。
</details>

---

[← 上一課：Lesson 10 比較差異、提權與監聽](unit2-lesson5.html) | [回課程目錄](../index.html) | [下一課：Lesson 12 逃脫受限 shell →](unit2-lesson7.html)
