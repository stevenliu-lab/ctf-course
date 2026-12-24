---
layout: page
title: "入門 16：出事自救（更新壞掉、開不了機、chroot）"
---

### 1. 概念講解

出事自救是指 Linux 系統發生問題、無法正常開機或操作時，使用救援工具（通常是隨安裝隨行的 Live USB）進入系統，找出並修復問題的過程。Linux 沒有 Windows「一鍵還原」或出廠重設，也沒有自動把壞掉的系統回到上一個狀態的按鈕，所以出事時唯一可靠的辦法就是自己動手修。

日常最常遇到的場景是：系統更新（pacman -Syu）之後重開機，結果卡在開機畫面、出現 initramfs 錯誤、或直接進不去桌面；另外有忘記使用者密碼、誤把 /etc/fstab 寫錯導致開機掛載失敗、以及不小心改錯了重要目錄的權限，導致系統服務無法啟動。

常見誤解以為「開不了機就要重灌」，其實大部分情況只需要掛載磁碟分區、進入系統內部修改設定即可修復，不會遺失個人檔案。另一個誤解以為 chroot 是很進階的指令，本質上只是「把根目錄換到另一個分區」，讓你像在正常系統一樣操作。

危險指令必須特別謹慎：rm -rf 會永久刪除檔案且無法從垃圾桶找回；dd 可以直接寫入裝置，寫錯目標會破壞整片磁碟的分區表；格式化會清空整個分區；chmod / chown 錯誤（例如把 /usr/bin 或 /etc 關鍵檔案的權限搞亂）會導致系統完全開不起來。安全做法是：先備份重要資料、先在自己家目錄下的安全練習目錄操作、不確定時先查閱說明或詢問，不要直接在系統關鍵路徑亂刪亂改。

出事時第一步不要驚慌重灌，先觀察錯誤訊息，再決定要不要掛載分區修復。大多數「開不了機」其實只是開機選單、設定檔或驅動模組出問題，個人檔案通常還在硬碟裡，不會因為開機失敗而消失。把 Live USB 當作急診室，帶進去檢查、修好、再出院，是比重灌更安全也更快的做法。

### 2. 指令與工具

在自己電腦的安全目錄練習（例如 ~/linux-intro/lesson16），不要直接對主系統分區做破壞性操作。

第一步：準備 Arch Live USB 並開機進入即時環境（不安裝到硬碟）。

```
lsblk
```
看什麼：列出所有磁碟與分區，找到你安裝 Arch 的根分區（例如 /dev/sda2），以及 EFI 分區（例如 /dev/sda1）。預期輸出是一個樹狀表格，包含 NAME、SIZE、TYPE、MOUNTPOINT 等欄位，TYPE 為 part 的是分區。

第二步：建立掛載點並掛載系統分區。

```
mkdir -p /mnt/arch
mount /dev/sda2 /mnt/arch
```
看什麼：mount 沒有錯誤訊息即代表成功。接著執行 ls /mnt/arch，預期看到 bin、boot、etc、home、usr、var 等標準目錄，代表已進入你的系統檔案。

第三步：若有 EFI 分區，一併掛載，然後進入 chroot。

```
mount /dev/sda1 /mnt/arch/boot
arch-chroot /mnt/arch
```
看什麼：arch-chroot 成功後，提示字元會變成 [root@archiso /]#，表示你已經「進入」了安裝在硬碟上的系統，這時執行的指令會影響真實系統，而非 Live USB。

常見修復指令（在 chroot 內執行）：

```
passwd 你的使用者名稱
```
用來重設忘記的密碼，預期輸出 passwd: password updated successfully。

```
journalctl -xb
```
查看開機日誌，預期輸出大量日誌行，找到標記為 failed 或 error 的行，即為開不了機的原因。

```
pacman -Syu
```
更新系統，但若已知某次更新導致問題，可用 pacman -U 與舊版套件檔降級。

```
grub-mkconfig -o /boot/grub/grub.cfg
```
重新產生開機選單，預期輸出顯示 Found linux image … 與 Found initrd image …，代表開機選單已更新。

危險指令只在練習資料夾示範，不直接對系統執行：

```
cd ~/linux-intro/lesson16
echo hello > test.txt
rm test.txt
```
rm 刪除後檔案不會進入垃圾桶，終端機操作刪除的檔案難以找回，這就是 rm 的風險。

dd 與格式化指令在此不演示，因為寫錯目標裝置會直接破壞整片磁碟，後果不可逆。

### 3. 作業

1. 用 Arch Live USB 開機，執行 lsblk，找出你主系統的根分區（/）與 EFI 分區，並寫下裝置名稱（例如 /dev/sda2）。
2. 將根分區掛載到 /mnt/arch，若有 EFI 分區也掛載到 /mnt/arch/boot，並執行 ls /mnt/arch 確認能看到 bin、etc、usr 等資料夾。
3. 使用 arch-chroot /mnt/arch 進入系統，執行 passwd 你的一般使用者名稱重設密碼，離開後重開機測試能否登入。
4. 在 ~/linux-intro/lesson16 建立測試檔案 test.txt，執行 rm test.txt 刪除，嘗試找回該檔案，記錄結果並說明為什麼 rm 刪除的檔案難以找回。
5. 查看 /mnt/arch/etc/fstab 內容，說明每一欄代表什麼，並解釋為什麼 fstab 寫錯會導致開不了機。

### 4. 分級提示

提示一：先用 Live USB 開機進入即時環境，不要直接安裝；用 lsblk 確認分區與裝置名稱。
提示二：用 mount 把系統分區掛到 /mnt/arch，再用 arch-chroot 進入內部操作，提示字元會變成 root。
提示三：危險指令（rm、dd、格式化、改權限）只在家目錄下的練習資料夾做，不要直接對 /mnt/arch 這種系統分區執行破壞性操作。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 根分區通常是最大的 ext4 分區（例如 /dev/sda2），EFI 分區較小且為 FAT32（例如 /dev/sda1），lsblk 的 SIZE 與 TYPE 欄位可區分。
2. mount /dev/sda2 /mnt/arch 後，ls /mnt/arch 應該看到 bin、boot、etc、home、usr、var 等標準目錄，代表掛載成功。
3. arch-chroot /mnt/arch 後執行 passwd <使用者名稱>，輸入新密碼兩次，成功會顯示 passwd: password updated successfully。離開用 exit，再重開機。
4. rm 刪除後檔案不會進入垃圾桶（終端機操作），除非有特別備份工具，否則難以找回，這就是風險所在。
5. fstab 六欄分別是：裝置、掛載點、檔案系統類型、掛載選項、dump、fsck 順序。寫錯裝置或選項會讓開機掛載失敗，進入 emergency mode。

</details>

### 完成前檢查清單

- 已準備 Arch 安裝用的 Live USB 並能開機進入即時環境
- 已用 lsblk 確認主系統根分區與 EFI 分區的裝置名稱
- 已將系統分區掛載並成功使用 arch-chroot 進入系統內部
- 已在家目錄練習資料夾測試 rm 的風險，不直接對系統分區執行破壞性指令
- 已檢查 /etc/fstab 與開機日誌，知道出錯時從哪裡開始排查


---

[← 上一課：入門 15](lesson15.html) | [回入門篇目錄](../tracks/intro.html) | [下一套：基礎課程 →](../tracks/basic.html)
