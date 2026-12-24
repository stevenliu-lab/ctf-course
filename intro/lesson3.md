---
layout: page
title: "入門 3：權限與 sudo（chmod/chown）"
---

### 1. 概念講解

Linux 是多使用者作業系統，每個檔案與資料夾都有擁有者、所屬群組與「其他人」三類使用者，每類又各有讀（r）、寫（w）、執行（x）三種權限。用 `ls -l` 可看到類似 `-rw-r--r--` 的字串，第一個字元代表類型（`-` 檔案、`d` 資料夾），之後每三個字元分別是擁有者、群組、其他人的權限。

舉例解讀 `-rwxr-xr--`：第一個 `-` 代表一般檔案；`rwx` 是擁有者可讀寫執行；`r-x` 是群組可讀執行但不可寫；`r--` 是其他人只可讀。若要讓自己的腳本能直接執行，需給擁有者加 `x` 權限，例如 `chmod +x script.sh`；若要保護重要設定檔，可設成只有擁有者可讀寫，例如 `chmod 600 config.conf`。

日常使用時，需要修改系統檔或安裝軟體時使用 `sudo`（以超級使用者 root 身分暫時執行）。Arch Linux 幾乎所有系統維護都透過 `sudo pacman` 安裝套件，與編輯 `/etc` 下的檔案完成，例如更改主機名稱或網路設定。

日常使用場景舉例：你寫了一個自動化腳本要每天執行，先用 `chmod +x backup.sh` 加執行權限，才能直接用 `./backup.sh` 運行；或是你要保護私人日記檔，用 `chmod 600 diary.txt` 讓只有自己能讀寫，防止其他使用者偷看。這些都是日常會碰到的權限設定。

在 Arch Linux 上，安裝軟體與修改系統設定幾乎都需要 `sudo`，例如 `sudo pacman -S 軟體名稱` 安裝套件，或編輯 `/etc/pacman.conf` 設定軟體來源。因為這些動作會影響整個系統，所以必須以 root 權限執行，且務必謹慎，避免誤操作導致系統無法開機。

權限管理的核心原則是「最小權限」，只給檔案與使用者完成工作所需的最少權限，不要一律開放全部權限。

常見誤解：以為 `chmod 777`（所有人都可讀寫執行）是「最方便」的做法，其實這會讓任何使用者與惡意程式都能修改你的檔案，是重大安全風險；以為 `sudo` 無所不能，其實 `sudo` 僅暫時提升該次指令的權限，不會改變你平常的身分，也不會讓你永遠以 root 行事。

危險操作：把關鍵系統檔（如 `/etc/passwd`、`/etc/sudoers`）權限設錯可能導致無法登入、sudo 失效甚至系統無法開機；`chown` 改錯擁有者也會讓程式無法存取自己的設定。安全做法：只給需要的最小權限，不要輕易用 777，改系統檔前先備份，`sudo` 指令執行前再確認一次，不要在不理解指令的情況下貼上網路上的 sudo 指令。

### 2. 指令與工具

在 `~/linux-intro-practice` 中練習，不要動到系統檔案：

1. 檢視權限
   $ touch myscript.sh
   $ echo "#!/bin/bash" > myscript.sh
   $ echo "echo hello" >> myscript.sh
   $ ls -l myscript.sh
   預期輸出：-rw-r--r-- 1 使用者 使用者 日期 時間 myscript.sh（沒有執行權限 x）。

2. 加執行權限（符號模式）
   $ chmod +x myscript.sh
   $ ls -l myscript.sh
   預期輸出：-rwxr-xr-x ... myscript.sh，擁有者多了 x，可直接執行 ./myscript.sh。

3. 數字模式設權限
   $ touch private.txt
   $ chmod 600 private.txt
   $ ls -l private.txt
   預期輸出：-rw------- ... private.txt，只有擁有者可讀寫，群組與其他人皆無權限。
   數字對照：4=讀，2=寫，1=執行，600 = 擁有者 4+2，群組 0，其他人 0。

4. 設定只有擁有者可讀寫，群組可讀（644）
   $ chmod 644 document.txt
   $ ls -l document.txt
   預期輸出：-rw-r--r-- ... document.txt，擁有者可讀寫，群組與其他人僅可讀，這是常見的文件預設權限。

5. 改擁有者與群組（chown）——需要 sudo
   $ sudo chown 使用者名稱:使用者名稱 myscript.sh
   預期輸出：(無輸出表示成功)，表示將檔案擁有者與群組都設為該使用者。
   需要輸入你的使用者密碼（輸入時不會顯示字元，直接按 Enter）。

6. 用 sudo 編輯系統設定（範例，僅查看不修改）
   $ sudo cat /etc/hostname
   預期輸出：顯示主機名稱，例如 arch-linux，表示以 root 身分讀取系統檔成功。

7. 設定資料夾執行權限（chmod 755）
   $ mkdir -p mydir/sub
   $ chmod 755 mydir
   $ ls -ld mydir
   預期輸出：drwxr-xr-x ... mydir，d 代表資料夾，755 代表擁有者可讀寫執行，群組與其他人可讀執行。

8. 僅加擁有者執行權限（chmod u+x）
   $ chmod u+x myscript.sh
   $ ls -l myscript.sh
   預期輸出：-rwxr--r-- ... myscript.sh，只有擁有者多了 x，群組與其他人保持不變。

9. 群組加寫入權限（chmod g+w）
   $ chmod g+w document.txt
   $ ls -l document.txt
   預期輸出：-rw-rw-r-- ... document.txt，群組也多了 w 權限，可由同群組使用者修改。

### 3. 作業

1. 建立 `test.sh` 並寫入 `echo "hello arch"`，先用 `ls -l` 確認沒有執行權限，嘗試直接執行 `./test.sh` 並記下錯誤訊息。
2. 用 `chmod +x test.sh` 加執行權限後，再執行 `./test.sh`，記下輸出並說明為什麼這次成功。
3. 建立 `secret.txt` 寫入任意內容，用 `chmod 600 secret.txt` 設為只有擁有者可讀寫，再用 `ls -l` 確認權限變為 `-rw-------`。
4. 用 `sudo cat /etc/hostname` 讀取主機名稱，記下輸出；說明為什麼沒有 sudo 直接 `cat /etc/hostname` 通常也能讀，但修改 `/etc` 檔案就需要 sudo。
5. （概念）說明為什麼不應該把日常檔案設成 `chmod 777`，並說明執行 `sudo` 前應確認什麼。

### 4. 分級提示

提示一：建立腳本用 `echo "內容" > test.sh`，執行前需先用 `chmod +x test.sh` 加執行權限，否則會出現 Permission denied。
提示二：數字權限 4=讀、2=寫、1=執行，600 代表擁有者可讀寫、群組與其他人無任何權限；`ls -l` 即可確認結果。
提示三：`sudo` 會要求輸入你自己的使用者密碼（螢幕不顯示字元是正常的），執行系統層級指令前先再確認指令內容。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. `echo 'echo "hello arch"' > test.sh`；`ls -l` 顯示 `-rw-r--r--`，直接執行 `./test.sh` 會出現 `Permission denied`，因為沒有執行權限。
2. `chmod +x test.sh` 後 `ls -l` 顯示 `-rwxr-xr-x`，執行 `./test.sh` 輸出 `hello arch`，因為現在擁有者有執行權限，終端機才願意直接運行。
3. `chmod 600 secret.txt` 後 `ls -l` 顯示 `-rw-------`，只有擁有者可讀寫，群組與其他人無任何權限。
4. `sudo cat /etc/hostname` 輸出主機名稱（如 arch-linux）；讀取許多 /etc 檔案不一定需要 sudo，但修改 /etc 檔案需要 root 權限，故使用 sudo。
5. 777 讓任何使用者與程式都能讀寫執行，惡意軟體可惡意修改；sudo 執行前應確認指令不會誤刪或改壞系統關鍵檔，且只在需要時使用。

</details>

### 完成前檢查清單

- 能解讀 `ls -l` 權限字串，區分擁有者、群組、其他人的 rwx
- 練習過 `chmod +x` 加執行權限並成功執行腳本
- 練習過數字模式 `chmod 600` 設定僅擁有者可讀寫
- 練習過 `sudo` 以提升權限讀取系統檔，並明白密碼輸入不顯示是正常
- 已完成所有作業並參閱參考作答自行檢查


---

[← 上一課：入門 2](lesson2.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 4 →](lesson4.html)
