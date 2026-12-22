---
layout: page
---

# Unit 2：Linux 指令補完（Bandit）

## 課程說明
透過 Bandit 0-33 關卡補完 Linux 指令、檔案屬性、文字處理、編碼、SSH 金鑰與 Git 基礎。

本講義共分 9 段，每段對應一組 Bandit 關卡。每段包含：概念講解（生活例子）、Arch Linux 指令範例、作業（概念驗證題 + Bandit 關卡挑戰）、分級提示與參考解答（摺疊，不洩漏 Bandit 密碼）。

---

## 課表結構（9 段概念）

| 段落 | 概念（一句說明） | 對應 Bandit 關卡 |
|------|------------------|------------------|
| 1 | 讀取特殊檔名（以 - 開頭、空格、隱藏檔）需用 ls -a 與 cat 處理 | Bandit 0-4 |
| 2 | 用 file 與 find 按可讀權限、大小、擁有者尋找檔案 | Bandit 4-7 |
| 3 | 文字處理與編碼：grep/sort/uniq/strings/base64/ROT13、多層壓縮解開 | Bandit 7-13 |
| 4 | SSH 金鑰與網路：ssh -i / nc / TLS / nmap 掃 port | Bandit 13-17 |
| 5 | diff 比較差異、setuid 提權、開 listener 監聽連線 | Bandit 17-21 |
| 6 | cron 排程任務、寫 shell script、爆破 PIN 碼 | Bandit 21-25 |
| 7 | 逃脫受限 shell（restricted shell） | Bandit 25-27 |
| 8 | Git 操作：clone / history / branch / tag / push | Bandit 27-32 |
| 9 | shell escape 脫出受限環境 | Bandit 32-33 |

---

# 第 1 段：特殊檔名與隱藏檔（Bandit 0-4）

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

# 第 2 段：尋找檔案與判斷類型（Bandit 4-7）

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

# 第 3 段：文字處理與編碼（Bandit 7-13）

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

# 第 4 段：SSH 金鑰與網路基礎（Bandit 13-17）

## 概念講解
SSH 像是一把「電子門鎖鑰匙」，安全遠端登入另一台電腦。`-i` 指定使用哪把私密金鑰（像挑對應的實體鑰匙）。`nc`（netcat）像是一支「電話」，連到遠端電腦的某個埠號傳訊息。`nmap` 像是「門牌掃描器」，檢查一台電腦開了哪些埠號。TLS/SSL 把通訊內容加密，像封好信封防止竊聽。

## Arch Linux 指令範例
```bash
ssh -i private_key user@host
ssh-keygen -t ed25519
nc host port
nmap host
openssl s_client -connect host:port
```

## 作業

### 概念驗證題
Q1. `ssh -i` 的 `-i` 代表什麼？
A. ignore　B. identity（指定私密金鑰檔案）　C. install　D. input

Q2. `nmap` 的主要用途是什麼？

### Bandit 關卡挑戰
完成 Bandit 13 到 Bandit 17，練習 `ssh -i` 登入、`nc` 與伺服器溝通、掃描埠號與 TLS 連線。

## 分級提示
提示一：`-i` 是 identity 的縮寫，指定要用哪一把私密金鑰進行 SSH 認證。
提示二：`nmap` 掃描開放埠號；`nc` 可連到特定埠發送/接收訊息；`openssl s_client` 用於 TLS 加密連線。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。`-i` 指定身分識別檔案（私密金鑰路徑）。
Q2 答案：掃描網路主機開放的埠號與服務。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，先用 `nmap` 確認開放埠，再用 `nc` 或 `openssl s_client` 連線，必要時搭配 `ssh -i` 使用指定金鑰登入。
</details>

---

# 第 5 段：比較差異、提權與監聽（Bandit 17-21）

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

# 第 6 段：排程任務、腳本與 PIN 爆破（Bandit 21-25）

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

# 第 7 段：逃脫受限 shell（Bandit 25-27）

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

# 第 8 段：Git 基礎操作（Bandit 27-32）

## 概念講解
Git 像是「儲存點機器」，紀錄每一次檔案修改的版本。`git clone` 是下載別人的專案（像複製一整套存檔），`git log` 是查看歷史紀錄（像翻看舊存檔列表），`branch` 是平行宇宙（同時發展不同方向），`tag` 是給重要版本標記名稱（像把關鍵存檔命名為「最終版」）。

## Arch Linux 指令範例
```bash
git clone https://example.com/repo.git
git log
git branch
git tag
git show <tag-or-commit>
git checkout <branch-or-commit>
```

## 作業

### 概念驗證題
Q1. `git log` 的主要用途是什麼？
A. 下載程式碼　B. 查看提交歷史紀錄　C. 刪除分支　D. 建立新標記

Q2. `git tag` 用來做什麼？

### Bandit 關卡挑戰
完成 Bandit 27 到 Bandit 32，練習 git clone、查看 history/branch/tag，並從 Git 儲存庫中找出下一關密碼。

## 分級提示
提示一：`git log` 顯示歷史提交；`git branch` 列出分支；`git tag` 列出標記；`git show` 可檢視特定版本的內容。
提示二：密碼可能隱藏在舊的提交、某個分支或標記裡，不一定在目前的最新版本中。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。查看提交歷史紀錄。
Q2 答案：給特定的提交（commit）打標記名稱，方便以後參考重要版本。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，用 `git log`、`git branch`、`git tag` 遍歷所有版本與分支，並用 `git show` 檢視可疑版本內容。
</details>

---

# 第 9 段：shell escape 脫出受限環境（Bandit 32-33）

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
