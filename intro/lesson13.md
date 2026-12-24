---
layout: page
title: "入門 13：壓縮與備份（tar/zip/rsync）"
---

### 1. 概念講解

壓縮是把一個或多個檔案編碼成較小的單一檔案，目的是節省儲存空間、讓傳輸更快，也方便一次處理多個檔案。打包（tar）是把多個檔案合併成一個檔案，不一定會變小；壓縮（gzip/xz/zip）則是在打包的基礎上進一步縮小體積。常見副檔名有 .tar（僅打包）、.tar.gz/.tgz（打包＋gzip 壓縮）、.tar.xz（較高壓縮比）、.zip（跨平台相容）。

日常什麼時候用到？下載軟體原始碼常見 .tar.gz；將一堆照片或文件打包傳給同學；備份重要設定檔與專案，以免誤刪或系統壞掉時能還原；CTF 題目檔常以 .zip 或 .tar.gz 發佈。Arch 使用者也會備份 /etc 設定檔與 pacman 安裝清單，方便重灌後快速恢復環境。

常見誤解是「壓縮等於備份」。壓縮檔仍只是一個檔案，放在同一顆硬碟，硬碟壞了連同壓縮檔一起遺失；真正的備份應放在不同位置（外接硬碟、雲端、另一台電腦），且保留多個版本。另一個誤解是「壓縮後可以直接編輯裡面的檔案」，實際上必須先解壓到資料夾才能修改，修改後要重新壓縮才會更新壓縮包。

危險指令方面，`rm` 刪除原檔前務必先確認壓縮包已正確建立且可解開，否則資料可能兩頭空；`dd` 寫錯磁碟會毀掉整個磁碟；格式化會清空所有資料；改權限設錯可能讓自己無法存取備份檔。`rsync --delete` 特別危險，它會刪除目的地多出來的檔案以保持與來源一樣，誤用可能刪掉備份裡原本該保留的檔案。安全做法：先在練習目錄用無關檔案試，刪除或覆寫前用 `ls` 確認目標，重要資料事先備份，且不要對根目錄或含萬用字元的不明路徑使用 `rm -rf`。

### 2. 指令與工具

所有練習請在家目錄建立安全練習資料夾，例如 `~/linux-intro/backup-practice`，不要碰到系統檔案。

建立練習資料夾與幾個檔案：

```bash
mkdir -p ~/linux-intro/backup-practice/docs
echo "這是檔案 A" > ~/linux-intro/backup-practice/docs/a.txt
echo "這是檔案 B" > ~/linux-intro/backup-practice/docs/b.txt
echo "這是檔案 C" > ~/linux-intro/backup-practice/docs/c.txt
ls -la ~/linux-intro/backup-practice/docs
```

預期輸出：顯示 a.txt、b.txt、c.txt 三個檔案，大小各不同，代表練習資料已準備好。

用 tar 建立 gzip 壓縮包（.tar.gz）：

```bash
tar -czvf ~/linux-intro/backup-practice/backup.tar.gz -C ~/linux-intro/backup-practice docs
```

預期輸出：`docs/`、`docs/a.txt`、`docs/b.txt`、`docs/c.txt`，表示已將 docs 資料夾打包壓縮。`-c` 建立、`-z` gzip 壓縮、`-v` 顯示處理過程、`-f` 指定檔名。

列出壓縮包內容而不解壓：

```bash
tar -tzvf ~/linux-intro/backup-practice/backup.tar.gz
```

預期輸出：列出 docs 與三個 txt 檔案的詳細資訊（權限、大小、日期），但不會解出任何檔案。

解壓縮到另一個資料夾：

```bash
mkdir -p ~/linux-intro/backup-practice/restore
tar -xzvf ~/linux-intro/backup-practice/backup.tar.gz -C ~/linux-intro/backup-practice/restore
ls -la ~/linux-intro/backup-practice/restore/docs
```

預期輸出：restore/docs 裡出現 a.txt、b.txt、c.txt，表示解壓成功，檔案內容應與原本相同。

用 zip 建立壓縮包（跨平台，Windows 也能打開）：

```bash
cd ~/linux-intro/backup-practice
zip -r archive.zip docs
```

預期輸出：顯示 `adding: docs/` 與三個檔案，建立出 archive.zip。

解壓 zip：

```bash
mkdir -p ~/linux-intro/backup-practice/restore-zip
unzip archive.zip -d ~/linux-intro/backup-practice/restore-zip
```

預期輸出：顯示 `Archive: archive.zip` 與 `inflating: docs/a.txt` 等，表示解壓完成。

用 rsync 同步資料夾（只複製有異動的部分，適合備份）：

```bash
rsync -av ~/linux-intro/backup-practice/docs/ ~/linux-intro/backup-practice/docs-backup/
```

預期輸出：列出 `sending incremental file list` 與三個檔案名稱，結尾顯示傳輸總量。注意來源與目的地都加上結尾 `/` 表示「同步資料夾內容」。

再次執行相同 rsync（無異動時）：

預期輸出：僅顯示 `sending incremental file list`，不複製任何檔案，代表 rsync 偵測到兩邊相同，沒有工作要做。

危險：`rsync -av --delete source/ dest/` 會刪除 dest 中 source 沒有的檔案以維持一致，初學者建議先不加 `--delete`，且務必先用 `ls` 確認兩邊路徑。

### 3. 作業

1. 在 `~/linux-intro/backup-practice` 建立一個資料夾 `project` 並放入三個不同內容的 txt 檔案，用 `tar -czvf` 壓縮成 `project.tar.gz`，再用 `tar -tzvf` 列出內容確認三個檔案都在裡面。
2. 將 `project.tar.gz` 解壓到新資料夾 `project-restore`，用 `ls` 與 `cat` 比對原檔與解壓後檔案內容是否一致。
3. 用 `zip -r` 將同一個 `project` 資料夾壓縮成 `project.zip`，再比較 `project.tar.gz` 與 `project.zip` 的大小（`ls -lh`），說明哪個較小。
4. 用 `rsync -av` 將 `project` 複製到 `project-backup`，再修改 `project` 中一個 txt 檔案內容，重新執行 rsync，觀察第二次只傳輸了哪個檔案。
5. 用自己話說明「壓縮不是備份」的意思，以及為什麼 `rsync --delete` 是危險指令，初學者應該怎麼做比較安全。

### 4. 分級提示

提示一：`tar -czvf 檔名.tar.gz 資料夾` 建立壓縮包，`-tzvf` 列內容不解壓，`-xzvf` 解壓；`-C` 指定切換到哪個資料夾操作。

提示二：`zip -r 壓縮包.zip 資料夾` 建立 zip，`unzip 壓縮包.zip -d 目的資料夾` 解壓；`ls -lh` 可以人類易讀單位（KB/MB）比較兩個壓縮包大小。

提示三：`rsync -av 來源/ 目的/` 只複製有異動的檔案，第二次相同內容時不會重複傳輸；`--delete` 會刪除目的地多餘檔案，初學者先不使用，且操作前用 `ls` 確認路徑。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. `mkdir project`，用 `echo "內容" > project/a.txt` 等建立三個檔案；`tar -czvf project.tar.gz project`；`tar -tzvf project.tar.gz` 應列出 project 與三個 txt 檔案。
2. `mkdir project-restore`，`tar -xzvf project.tar.gz -C project-restore`；用 `ls project` 與 `ls project-restore/project` 比對檔名，`cat` 比對內容應完全一致。
3. `zip -r project.zip project`；`ls -lh project.tar.gz project.zip` 比較大小，通常 gzip 與 zip 大小相近，視檔案內容而定，沒有固定哪一個絕對較小。
4. 第一次 `rsync -av project/ project-backup/` 複製所有檔案；修改其中一個 txt 後再執行，第二次僅顯示該被修改的檔案被傳輸，代表 rsync 偵測到異動。
5. 壓縮只是把檔案變小或合併，仍是單一檔案，放同一顆硬碟會隨硬碟一起遺失；備份要放在不同位置並保留多份。`rsync --delete` 會刪除目的地比來源多的檔案，路徑搞錯可能刪掉重要備份，初學者先不加 `--delete`，操作前用 `ls` 確認來源與目的地。

</details>

### 完成前檢查清單

- 會用 tar 建立、列出內容、解壓 .tar.gz 壓縮包
- 會用 zip/unzip 建立與解壓縮 .zip 檔
- 會用 rsync -av 同步資料夾，並理解第二次只傳異動部分
- 說明壓縮與備份的差異，明白 rsync --delete 風險
- 已完成所有作業並參閱參考作答自行檢查


---

[← 上一課：入門 12](lesson12.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 14 →](lesson14.html)
