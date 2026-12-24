---
layout: page
title: "入門 14：Arch 安裝全流程概覽（分割、pacstrap、桌面環境）"
---

### 1. 概念講解

Arch Linux 採用「自己動手從零組裝」的安裝理念，沒有圖形安裝精靈，全部在終端機下完成，遵循 KISS（保持簡單）原則。安裝完 Arch 是 Rolling release（滾動更新），不需要重灌到新版本，只需持續更新套件即可。整個安裝可以分為幾個大階段：準備安裝媒體、連網與時鐘、分割磁碟與格式化、掛載並安裝基礎系統、進入新系統設定、安裝開機管理程式、設定使用者與桌面環境、最後重開機。

日常什麼時候用到？一般使用者不會天天安裝 Arch，但了解整個流程能幫你重灌系統、修復開機問題、在虛擬機上練習、或為 CTF 乾淨環境準備系統。Arch 社群有非常詳細的 Wiki（Arch Wiki），安裝時照著「Installation guide」逐步操作是最可靠的方式。

安裝媒體是從 archlinux.org 下載 ISO，燒到 USB 隨身碟，開機後進入「live 環境」（隨身碟版本的 Arch，只在記憶體運行，不會動到硬碟）。在 live 環境下你有 root 權限，可以分割磁碟、安裝系統。安裝時不會自動幫你設定語系、時區、使用者、桌面，這些都要自己一步步做，所以不要期待安裝完就直接看到圖形桌面。

危險指令方面，分割磁碟若選錯裝置（例如把裝有 Windows 的 /dev/sda 當成目標），會刪除該磁碟所有資料；格式化分割區會清空該分割區所有檔案；`dd` 寫 ISO 到 USB 會清空 USB 內全部資料；`arch-chroot` 進入新系統後操作需謹慎，設錯設定檔可能導致無法開機；GRUB 安裝錯裝置會導致開機選單出不來。安全做法：先用 `lsblk` 確認裝置名稱，實作建議在虛擬機進行，不要在含重要資料的真實電碟上亂分割，重要資料事先備份。

常見誤解以為「Arch 安裝很難、只有專家能做」，其實照 Wiki 步驟一步步來，初學者也能完成；另一個誤解以為「安裝完就有桌面」，Arch 預設只有命令列介面，桌面環境（KDE、GNOME、XFCE 等）與顯示管理員都要額外安裝；還有人以為「pacstrap 會設定一切」，實際上 pacstrap 只安裝基礎套件到 /mnt，時區、語系、網路、開機管理程式都要你在 chroot 裡自行設定。

### 2. 指令與工具

以下是安裝概覽，請在虛擬機或不含重要資料的空機上實作，不要在自己的日常用電腦直接分割磁碟。

確認目前磁碟裝置與分割：

```bash
lsblk
```

預期輸出：列出磁碟（如 sda、nvme0n1）與分割區（sda1、sda2），顯示大小與掛載點，用來確認要安裝到哪顆磁碟。

分割磁碟（範例，危險，確認裝置名稱後再執行）：

```bash
cfdisk /dev/sda
```

預期輸出：進入互動式分割介面，可建立 EFI 分割區、根分割區 `/`、交換分割區，選寫入後離開。每個電腦的裝置名稱可能不同，請依 `lsblk` 結果判斷。

格式化分割區（範例，危險，會清空該分割區所有資料）：

```bash
mkfs.fat -F32 /dev/sda1
mkfs.ext4 /dev/sda2
```

預期輸出：顯示建立檔案系統的過程與完成訊息，sda1 為 FAT32（EFI），sda2 為 ext4（根目錄）。

掛載並安裝基礎系統：

```bash
mount /dev/sda2 /mnt
mkdir -p /mnt/boot/efi
mount /dev/sda1 /mnt/boot/efi
pacstrap /mnt base linux linux-firmware
genfstab -U /mnt >> /mnt/etc/fstab
```

預期輸出：mount 通常無顯示，pacstrap 下載並安裝數百個基礎套件，genfstab 將分割區 UUID 寫入 /mnt/etc/fstab。

進入新系統設定（chroot）：

```bash
arch-chroot /mnt
```

預期輸出：提示字元變成 `[root@archiso /]#`，表示已進入剛安裝的系統，之後的設定指令都在這裡執行。

設定時區、時鐘與語系：

```bash
ln -sf /usr/share/zoneinfo/Asia/Taipei /etc/localtime
hwclock --systohc
locale-gen
```

預期輸出：通常無顯示，設定時區為台北並寫入硬體時鐘，locale-gen 產生語系。

設定主機名、網路、root 密碼與一般使用者：

```bash
echo archlinux > /etc/hostname
passwd
useradd -m -G wheel -s /bin/bash 使用者名稱
passwd 使用者名稱
```

預期輸出：`passwd` 會兩次詢問輸入新密碼（輸入時不顯示字元），`useradd` 建立家目錄並加入 wheel 群組（可用 sudo）。

安裝開機管理程式 GRUB（UEFI 範例）：

```bash
pacman -S grub efibootmgr
grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=GRUB
grub-mkconfig -o /boot/grub/grub.cfg
```

預期輸出：下載 grub 與 efibootmgr，安裝開機程式到 EFI 分割區，並產生 grub.cfg 開機選單設定。

安裝桌面環境（以 KDE Plasma 為例，需顯示伺服器與顯示管理員）：

```bash
pacman -S xorg plasma sddm
systemctl enable sddm
```

預期輸出：安裝大量桌面相關套件，`systemctl enable sddm` 設定開機自動啟動登入畫面。

離開 chroot、卸載並重開機：

```bash
exit
umount -R /mnt
reboot
```

預期輸出：`exit` 回到 live 環境，`umount -R /mnt` 卸載所有掛載，`reboot` 重開機，取出安裝 USB 後應進入剛安裝的 Arch 與 GRUB 開機選單。

### 3. 作業

1. 用自己話列出 Arch 安裝的大致步驟順序，請至少寫出 8 個主要步驟，並說明每個步驟的目的。
2. 說明 `pacstrap` 的作用，以及安裝完基礎系統後為什麼仍需要用 `arch-chroot` 進入新系統設定。
3. 說明分割磁碟時為什麼要先確認裝置名稱（例如 /dev/sda 與 /dev/nvme0n1 的差別），若選錯裝置會有什麼風險？
4. Arch 安裝完成後預設沒有圖形桌面，要安裝哪幾類套件才能有桌面？請列舉 Xorg/Wayland、桌面環境、顯示管理員各舉一例。
5. 說明 `genfstab` 與 `/etc/fstab` 的作用，以及如果沒有正確設定 fstab 開機會發生什麼事。

### 4. 分級提示

提示一：安裝大致順序為連網→時鐘→分割→格式化→掛載→pacstrap 安裝基礎系統→genfstab→arch-chroot→設定時區語系主機名→設定密碼與使用者→安裝 GRUB→安裝桌面環境→重開機。

提示二：pacstrap 只把基礎套件安裝到 /mnt，時區、語系、網路、開機管理程式、使用者都沒有自動設定，必須用 arch-chroot 進入新系統自己設定，開機後才能正常運作。

提示三：裝置名稱決定你要分割哪顆硬碟，選錯會刪除該硬碟全部資料（例如把裝 Windows 的硬碟分割會遺失 Windows）；桌面需要 Xorg 或 Wayland（顯示伺服器）、一個桌面環境（如 KDE Plasma/GNOME/XFCE）與一個顯示管理員（如 SDDM/GDM）才能開出圖形登入畫面。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 範例步驟：(1) 開機進 live 環境與連網，(2) 設定時鐘，(3) 用 lsblk/cfdisk 分割磁碟，(4) 格式化分割區，(5) 掛載根與 EFI 到 /mnt，(6) pacstrap 安裝 base/linux/linux-firmware，(7) genfstab 產生 fstab，(8) arch-chroot 進入新系統，(9) 設定時區語系主機名網路，(10) 設定 root 與一般使用者密碼，(11) 安裝與設定 GRUB，(12) 安裝桌面環境與顯示管理員，(13) 重開機。
2. pacstrap 只安裝基礎套件到 /mnt，arch-chroot 是將根目錄切換到 /mnt，讓你在新系統環境下設定時區、語系、網路、密碼、開機程式，這些設定才會儲存到新系統。
3. 裝置名稱代表實體硬碟，/dev/sda 與 /dev/nvme0n1 是不同硬碟，選錯會格式化或分割錯誤硬碟，導致該硬碟所有資料（包括 Windows 與個人檔案）遺失。
4. 需要顯示伺服器（Xorg 或 Wayland）、桌面環境（KDE Plasma / GNOME / XFCE）、顯示管理員（SDDM / GDM / LightDM），三者缺一不可才能有圖形登入與桌面。
5. genfstab 根據分割區 UUID 產生 /etc/fstab，開機時系統依 fstab 自動掛載分割區；若無正確 fstab，根分割區可能無法掛載，導致開機進入 emergency mode 或無法開機。

</details>

### 完成前檢查清單

- 能列出 Arch 安裝的主要步驟順序並說明各自目的
- 理解 pacstrap 僅安裝基礎套件，arch-chroot 後才進行系統設定
- 知道分割前要先用 lsblk 確認裝置名稱，並明白選錯風險
- 知道桌面需顯示伺服器＋桌面環境＋顯示管理員才能出現
- 理解 genfstab 與 /etc/fstab 在開機掛載分割區的作用
- 已完成所有作業並參閱參考作答自行檢查


---

[← 上一課：入門 13](lesson13.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 15 →](lesson15.html)
