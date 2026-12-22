---
layout: page
title: "Lesson 11：排程任務、腳本與 PIN 爆破（Bandit 21-25）"
---

### 1. 概念講解

結論先說：cron 是電腦裡的「鬧鐘排程表」，讓指令在你設定的時間自動執行；shell script 是把一串指令寫成檔案，一次執行就能完成多個步驟；PIN 爆破則是用迴圈快速嘗試所有組合，直到找到正確密碼為止。

生活上可以這樣想像：cron 像是你請咖啡店每天早上七點自動幫你準備好一杯咖啡，你不需要每天親自點單，店家會照時間表自動做。shell script 像是食譜，把「洗菜、切菜、下鍋、裝盤」寫在紙上，你只要照著食譜做一次，就不需要每個步驟都重新思考。PIN 爆破就像轉組合鎖，從 0000 開始一個接一個試，總有一組會打開鎖，而且電腦試組合的速度比人類快得多。

為什麼要學這些？因為在 CTF 比賽中，很多關卡會透過定時任務自動產生 flag、把線索藏在排程表裡，或要求你寫腳本自動化重複動作。懂得讀 crontab 就能發現系統在背景跑什麼；會寫 shell script 就能把手動的步驟自動化，節省時間；懂 PIN 爆破的邏輯，就能理解為什麼弱密碼很容易被破解，以及如何防範。

常見誤解有一個：很多人以為 crontab -e 編輯的是系統所有使用者的排程，其實預設只編輯「目前登入使用者」自己的排程，想改別人或系統排程需要根權限。另一個誤以為是 shell script 儲存後就能直接執行，其實必須用 chmod +x 加上執行權限，並用 ./script.sh 呼叫，否則會被拒絕執行。PIN 爆破也不代表「亂試就能破任何密碼」，如果伺服器有錯誤嘗試次數限制或鎖定機制，盲目爆破會被封鎖。

跟 CTF 的關係：這一課的 cron、shell script 與 PIN 爆破直接對應到 Bandit 21~25 關卡。你會需要讀取 crontab 找出下一關密碼、寫簡單腳本自動化動作，以及用迴圈嘗試 PIN 組合。這些都是 CTF 中「自動化」與「控制流程」的基礎，掌握後能讓你在後續關卡更快找出規律。

### 2. 指令範例（Arch Linux）

列出目前使用者的 cron 排程：

```bash
crontab -l
```

這會顯示你目前帳號下所有設定好的定時任務，讓你知道系統背景在幫你跑什麼。

編輯目前使用者的 cron 排程表：

```bash
crontab -e
```

這會開啟文字編輯器，讓你新增、修改或刪除定時任務。

建立一個簡單的 shell script 檔案：

```bash
cat > myscript.sh << 'EOF'
#!/bin/bash
echo "Hello, Bandit"
EOF
```

這會把指令寫進 myscript.sh 檔案，#!/bin/bash 告訴系統用 bash 來執行這個腳本。

給予該腳本執行權限：

```bash
chmod +x myscript.sh
```

這會為 myscript.sh 加上「可執行」權限，否則你無法直接用 ./ 跑它。

直接執行剛才建立的腳本：

```bash
./myscript.sh
```

這會執行腳本內容，畫面上應該會印出 Hello, Bandit。

用迴圈嘗試從 0000 到 9999 的所有組合：

```bash
for i in {0000..9999}; do echo "Trying $i"; done
```

這會依序印出每個 PIN 組合，示範如何用迴圈自動產生大量嘗試，但這裡只印出來沒有實際送給伺服器。

### 3. 講義後作業

**概念驗證題**

Q1. `crontab -l` 的作用是什麼？
A. 刪除所有排程　B. 列出目前使用者的 cron 排程　C. 鎖定 crontab 檔案　D. 顯示系統時間

Q2. shell script 檔案要能被直接執行，需要加上什麼權限？

**對應練習**

完成 Bandit 21 到 Bandit 25，練習 cron 排程、寫 shell script、以及用迴圈爆破 PIN 碼取得下一關密碼。

### 4. 分級提示

**提示一**：`crontab -l` 列出目前使用者的 cron 排程，`crontab -e` 編輯排程表；shell script 需要先用 `chmod +x` 加上執行權限，再以 `./script.sh` 執行。

**提示二**：PIN 爆破可用 `for` 迴圈逐一產生組合，搭配觀察伺服器回應來判斷是否正確；注意不要將完整密碼寫在提示或作答中。

<details>
<summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>

Q1 答案：B。列出目前使用者的 cron 排程。
Q2 答案：執行權限（x），通常用 `chmod +x` 加上，並以 `./script.sh` 執行。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，先檢查 crontab 是否有自動執行的任務，寫 shell script 自動化重複動作，並用迴圈嘗試 PIN 組合。
</details>

### 5. 完成勾選框

- [ ] Lesson 11 排程任務、腳本與 PIN 爆破（Bandit 21-25）已完成

---

[← 上一課：Lesson 10 比較差異、提權與監聽](unit2-lesson5.html) | [回課程目錄](../index.html) | [下一課：Lesson 12 逃脫受限 shell →](unit2-lesson7.html)
