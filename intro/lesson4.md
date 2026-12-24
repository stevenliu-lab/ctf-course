---
layout: page
title: "入門 4：編輯器：nano 先學會、vim 基本進出存檔"
---

### 1. 概念講解

編輯器是用來修改「純文字檔案」的程式，純文字檔案不含字型、顏色、格式，只有純文字，常見副檔名有 .txt、.conf、.sh、.py。Linux 上幾乎所有設定檔都是純文字，所以會開編輯器就等於會改系統設定。

文字編輯器與文字處理軟體（例如 Word、Google Docs）不同，後者會把字型、顏色、段落格式一起儲存，檔案不是純文字。Linux 設定檔、腳本、程式原始碼都必須用純文字編輯器開啟，用 Word 改設定檔會把格式代碼寫進去，導致系統讀不懂。

為什麼先學 nano 再學 vim？nano 是「非模式」編輯器，開啟後直接打字就會寫進檔案，離開時詢問要不要儲存，和一般記事本差不多，適合新手快速上手。vim 則是「模式編輯器」，有指令模式與插入模式之分，新手常卡在「打不出字」或「離不開」，但 vim 功能強大、幾乎所有 Linux 都預載，值得學基本進出存檔。

日常什麼時候會用到？改 ~/.bashrc、寫腳本、修改設定檔、查看 log 片段、寫簡單筆記都會用。常見誤解以為「會用 vim 才算會 Linux」，其實 nano 足夠處理大部分日常工作，vim 只是進階選擇。另一個誤解是以為編輯器像 Word 會自動儲存，Linux 文字編輯器不會自動儲存，必須主動執行儲存指令，關閉前沒儲存的內容會遺失。

編輯器本身不會刪除檔案，但「誤儲存」可能把重要設定檔蓋掉，導致服務無法啟動或登入失敗。安全做法：先在自己的練習目錄（例如 ~/linux-intro-practice）操作，不要直接改 /etc 裡的系統設定檔；改重要檔案前先複製備份，例如 cp 設定檔 設定檔.bak；vim 離開前確認是否要儲存，不要亂按 :q! 丟掉剛改的內容。

### 2. 指令與工具

在家目錄建立練習資料夾，所有操作都在這裡進行，不碰到系統檔：

mkdir -p ~/linux-intro-practice
cd ~/linux-intro-practice

預期輸出：沒有訊息代表成功，提示符號回到 ~/linux-intro-practice。

用 nano 建立一個練習檔案：

nano hello.txt

畫面會出現 nano 編輯器，底部顯示快捷鍵列（^O 儲存，^X 離開，^G 說明）。鍵入幾行文字，例如：

Hello Linux
這是 nano 練習

按 Ctrl+O 儲存，nano 詢問檔案名稱，直接按 Enter 確認；出現「Wrote ...」代表儲存完成。按 Ctrl+X 離開，回到命令列。

用 cat 查看檔案內容確認儲存正確：

cat hello.txt

預期輸出：
Hello Linux
這是 nano 練習

再次用 nano 開啟同一個檔案，追加內容：

nano hello.txt

在最後一行新增「第三行文字」，按 Ctrl+O Enter 儲存，按 Ctrl+X 離開。再用 cat 確認：

cat hello.txt

預期輸出：
Hello Linux
這是 nano 練習
第三行文字

接著學 vim，開啟另一個檔案：

vim vimtest.txt

vim 預設處於「指令模式」，這時鍵盤輸入會被當成指令，不會直接打字。按 i 進入「插入模式」，畫面底部會出現 -- INSERT --，此時才能打字。輸入：

Vim 進階練習
第一行

打完後按 Esc 回到指令模式（-- INSERT -- 消失）。儲存並離開輸入 :wq 並按 Enter，出現底部訊息後離開 vim，回到命令列。用 cat 確認：

cat vimtest.txt

預期輸出：
Vim 進階練習
第一行

若只要儲存不離開，在指令模式輸入 :w 並按 Enter，出現「... written」代表已儲存，但仍留在 vim。若只要離開不儲存，輸入 :q! 並按 Enter，vim 會捨棄所有未儲存修改並離開，這是撤銷錯誤修改的常用做法，但會永遠遺失剛才輸入的內容。

### 3. 作業

1. 在 ~/linux-intro-practice 裡用 nano 建立 notes.txt，輸入三行自己今天學到的 Linux 指令，儲存並離開，再用 cat 顯示內容確認無誤。
2. 用 vim 建立 vimtry.txt，進入插入模式輸入兩行文字，按 Esc 後用 :wq 儲存離開，再用 cat 查看確認內容已寫入。
3. 用 vim 建立 tmp.txt 輸入一些文字，故意不儲存直接用 :q! 離開，再用 cat 確認檔案不存在或內容沒有被寫入（說明 :q! 的效果）。
4. 將 notes.txt 複製一份為 notes.txt.bak 作為備份，說明為什麼改重要設定檔前要先備份。
5. 試著在 vim 裡輸入文字卻沒按 i 直接打字，觀察發生什麼事，並說明這是「模式」的差異。

### 4. 分級提示

提示一：nano 的儲存快捷鍵是 Ctrl+O，離開是 Ctrl+X；vim 要先按 i 才能打字，按 Esc 回指令模式，再輸入 :wq 儲存離開。

提示二：vim 打不出字通常是因為還在指令模式；離不開 vim 通常是因為忘了輸入 :wq 或 :q!，且必須先按 Esc。

提示三：cat 只是顯示檔案內容，不會修改；cp 複製檔案時原檔會保留，備份檔名通常加 .bak。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. nano notes.txt → 輸入三行 → Ctrl+O Enter 儲存 → Ctrl+X 離開 → cat notes.txt 看到三行內容。
2. vim vimtry.txt → i → 輸入兩行 → Esc → :wq Enter → cat vimtry.txt 確認兩行已寫入。
3. vim tmp.txt → i → 輸入文字 → Esc → :q! Enter → tmp.txt 不會被建立或內容空白，因為 :q! 放棄所有修改並離開。
4. cp notes.txt notes.txt.bak → 備份可在修改錯誤時還原，避免直接改壞原始設定檔。
5. 在 vim 指令模式直接打字，按鍵會被當成 vim 指令（例如觸發刪除、移動），不會在畫面上出現字元，必須按 i 進入插入模式才能輸入文字。

</details>

### 完成前檢查清單

- 已在 ~/linux-intro-practice 建立練習資料夾，未動到系統設定檔
- nano 能開啟、輸入、儲存（Ctrl+O）與離開（Ctrl+X）
- vim 能進入插入模式（i）、回指令模式（Esc）、儲存離開（:wq）
- 理解 :q! 會捨棄未儲存內容，僅在不想保留修改時使用
- 習慣改重要檔案前先以 cp 製作 .bak 備份


---

[← 上一課：入門 3](lesson3.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 5 →](lesson5.html)
