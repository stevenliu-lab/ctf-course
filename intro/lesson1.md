---
layout: page
title: "入門 1：終端機入門與檔案操作（ls/cd/cp/mv/rm）"
---

### 1. 概念講解

終端機（Terminal）是讓你直接用文字指令控制電腦的介面。雖然現代桌面有滑鼠視窗，但終端機仍是系統管理員、開發人員與 CTF 選手的主要工作工具，因為指令可以自動化、可重複，也能操作沒有圖形介面的伺服器。

你在學校只學過 C++，程式是寫在檔案裡再編譯執行；終端機則是「即時下達指令」，電腦會立刻執行並回覆結果。日常使用時，你會用它來切換資料夾、複製檔案、查看內容、安裝軟體，甚至遠端連線到其他電腦。Arch Linux 使用者幾乎每天都會透過終端機安裝套件與維護系統，例如用 `pacman` 安裝工具或編輯系統設定檔。

常見誤解是「終端機很難、只有駭客才用」。其實終端機只是另一種溝通方式，指令有固定語法，多練幾次就會上手。另一個誤解是「圖形介面做的事終端機都做不到」，反過來說，很多系統操作在終端機更快、更精確，甚至只有終端機能做。

危險指令方面，`rm` 會直接刪除檔案或資料夾，沒有「復原」按鈕，刪除後通常不會進入垃圾桶；`dd` 可直接寫入磁碟，寫錯對象會毀掉整個磁碟；格式化磁碟會清空所有資料；改權限（chmod/chown）設錯可能讓你自己無法存取檔案，甚至讓系統無法開機。安全做法：先在練習目錄用無關檔案試，刪除前先用 `ls` 確認目標，避免使用 `rm -rf` 對著根目錄或含萬用字元的不明路徑，重要資料事先備份。

終端機的基本操作邏輯是「先確認位置，再下達指令」。每次開啟終端機，你預設位於家目錄（`~`），用 `pwd` 確認目前在哪，再用 `cd` 切換到要操作的資料夾，這樣才不會誤刪或誤改錯地方的檔案。

日常使用場景舉例：你下載了一個 CTF 題目的壓縮檔到 `~/Downloads`，先用 `cd ~/Downloads` 進入該資料夾，用 `ls` 確認檔名，再用解壓縮指令處理；或是你要編輯一個設定檔，先用 `cd` 進到該專案資料夾，用 `ls` 列出所有檔案，找到目標後再開啟編輯。這些操作全都不需要滑鼠，只需幾個指令就能完成。

小技巧：在終端機輸入指令時，按下 `Tab` 鍵可自動補齊檔案或資料夾名稱，避免打錯；按下方向鍵上可重複使用之前的指令。這兩個功能對初學者很實用，能大幅減少誤輸入路徑的機會，也讓操作更快速。

### 2. 指令與工具

所有練習請在自己家目錄下建立一個安全練習資料夾，例如 `~/linux-intro-practice`，不要在系統檔案亂動。

1. 查看目前所在資料夾（pwd）
   $ pwd
   /home/使用者名稱
   預期輸出：顯示目前絕對路徑，確認你在哪裡，避免在錯資料夾操作。

2. 列出目前資料夾內容（ls）
   $ ls
   linux-intro-practice  Documents  Downloads
   加上 -l 可看詳細權限與大小，加上 -a 可看隱藏檔（開頭為 . 的檔案）：
   $ ls -la
   預期輸出：每行一個檔案，顯示權限、擁有者、大小、修改時間、檔名，包含 . 與 .. 隱藏項目。

3. 建立練習資料夾並進入（mkdir / cd）
   $ mkdir ~/linux-intro-practice
   $ cd ~/linux-intro-practice
   $ pwd
   預期輸出：/home/使用者名稱/linux-intro-practice，表示已進入該資料夾。

4. 建立幾個練習檔案（touch / echo）
   $ touch a.txt b.txt note.md
   $ echo "hello linux" > hello.txt
   $ ls
   預期輸出：a.txt  b.txt  hello.txt  note.md，四個檔案都出現在清單中。

5. 複製檔案（cp）
   $ cp hello.txt hello-backup.txt
   $ ls
   預期輸出：多出 hello-backup.txt，內容與 hello.txt 相同，原檔案仍保留。

6. 複製整個資料夾（cp -r）
   $ mkdir -p notes/sub
   $ cp -r notes notes-copy
   $ ls
   預期輸出：多出 notes-copy 資料夾，內含 sub 子資料夾，-r 代表遞迴複製。

7. 移動與重新命名（mv）
   $ mv a.txt moved-a.txt
   $ mv note.md notes/
   預期輸出：檔案名稱改為 moved-a.txt，或被移到子資料夾 notes 中，原位置不見。

8. 刪除檔案（rm）——危險指令，先練習在無關檔案上
   $ rm moved-a.txt
   $ ls
   預期輸出：moved-a.txt 不見了，已永久刪除，不進入垃圾桶，無法輕易復原。

9. 查看檔案內容（cat）——安全，只讀不修改
   $ cat hello.txt
   預期輸出：hello linux，直接在終端機顯示檔案全部內容，不會修改檔案。

10. 互動式刪除（rm -i）——較安全的刪除方式
   $ rm -i hello-backup.txt
   預期輸出：rm: remove regular file 'hello-backup.txt'?，終端機會先詢問確認，輸入 y 並按 Enter 才會刪除，避免誤刪。

### 3. 作業

1. 在 `~/linux-intro-practice` 建立三個檔案 `one.txt`、`two.txt`、`three.txt`，內容分別寫入「第一」、「第二」、「第三」。
2. 用 `ls -l` 列出該資料夾，將輸出截圖或記下每個檔案的大小與修改時間，說明你觀察到什麼。
3. 把 `one.txt` 複製成 `one-copy.txt`，再將 `two.txt` 重新命名為 `two-renamed.txt`，最後用 `ls` 確認四個檔案都存在。
4. 建立子資料夾 `backup`，把 `one-copy.txt` 移進 `backup`，再用 `ls` 與 `ls backup` 分別確認。
5. 刪除 `three.txt`，再用 `ls` 確認它已消失。嘗試用 `cat three.txt`，說明出現什麼錯誤訊息以及為什麼。

### 4. 分級提示

提示一：建立檔案可用 `echo "內容" > 檔名`，這會將文字寫入檔案，建立資料夾用 `mkdir`。
提示二：`cp 原檔 新檔` 複製，`mv 舊名 新名` 重新命名，`mv 檔案 資料夾/` 移動，兩者之後都請用 `ls` 確認結果。
提示三：刪除後用 `cat 檔名` 會顯示「No such file or directory」，這正是因為檔案已被永久移除，不會進入垃圾桶。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. `echo "第一" > one.txt`、`echo "第二" > two.txt`、`echo "第三" > three.txt` 建立三個檔案，內容分別是對應的中文字。
2. `ls -l` 會顯示權限、擁有者、大小（位元組）、修改日期與檔名，三個檔案大小應分別對應中文字元數，修改時間接近建立時刻。
3. `cp one.txt one-copy.txt`；`mv two.txt two-renamed.txt`；`ls` 應看到 one-copy.txt 與 two-renamed.txt 與 one.txt 與 three.txt 共四個檔案。
4. `mkdir backup`；`mv one-copy.txt backup/`；`ls` 不再看到 one-copy.txt，`ls backup` 能看到 one-copy.txt，表示檔案已成功移入子資料夾。
5. `rm three.txt` 後 `ls` 不再顯示 three.txt；`cat three.txt` 輸出 `cat: three.txt: No such file or directory`，因為檔案已被永久移除，終端機不設垃圾桶，刪除後無法直接復原。

</details>

### 完成前檢查清單

- 已在家目錄建立 `~/linux-intro-practice` 練習資料夾
- 能夠用 `pwd`、`ls`、`cd` 分別查詢位置、列出內容、切換資料夾
- 練習過 `cp` 複製、`mv` 移動與重新命名、並用 `ls` 確認
- 練習過 `rm` 刪除，並明白刪除後無法透過垃圾桶復原
- 已完成所有作業並參閱參考作答自行檢查


---

[← 回課程目錄](../index.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 2 →](lesson2.html)
