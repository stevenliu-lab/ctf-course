---
layout: page
title: "入門 15：雙系統與 GRUB 開機選單"
---

### 1. 概念講解

雙系統（dual boot）是指一台電腦安裝兩個以上的作業系統，開機時可以選擇進入哪一個。常見組合是保留 Windows 並安裝 Arch Linux，這樣既能用 Windows 玩遊戲、處理文件，又能用 Arch 學 Linux、做 CTF 題目。兩個系統各自佔用不同的分割區，平時互不干擾，開機只會運行其中一個。

開機流程大約是：開機固件（BIOS/UEFI）→ 開機管理程式（如 GRUB）→ 開機選單→ 作業系統。GRUB（GRand Unified Bootloader）是開機管理程式，負責讓你在開機時選擇進入 Windows 或 Arch，也可以設定預設進入哪一個、開機選單顯示幾秒後自動選預設項目、以及臨時編輯開機參數（例如進入單人維護模式）。

UEFI 開機需要 EFI 系統分割區（ESP），用來存放開機管理程式的檔案。ESP 通常格式為 FAT32，大小幾百 MB，掛載到 /boot 或 /boot/efi。Arch 與 Windows 可以共用同一個 ESP，各自把開機檔案放在不同子資料夾，不會互相干擾。

日常什麼時候用到？開機時看到 GRUB 選單選擇進入 Arch 或 Windows；安裝完新系統後確認開機選單有兩個選項；當 Windows 更新後開機選單不見，需要修復 GRUB；偶爾要修改開機參數來解決硬體相容性問題。

危險指令方面，安裝 Linux 時若誤格式化 Windows 分割區會刪除 Windows 與個人資料；`grub-install` 安裝錯磁碟會導致開機選單出不來；`dd` 寫錯 EFI 相關裝置會毀掉開機資訊；改 `/etc/default/grub` 設錯後忘記重新產生設定或設錯參數可能導致無法開機。Windows 更新有時會覆寫 EFI 開機項目，使得開機時直接進 Windows 而看不到 GRUB 選單，這時需要用 `efibootmgr` 把 Arch 開機項目調回優先，或從 live USB 修復。安全做法：分割前用 `lsblk` 確認哪個分割區是 Windows，不要碰它；改 grub 設定後務必執行 `grub-mkconfig` 重新產生選單；重要資料事先備份。

常見誤解是「安裝 Linux 會自動刪除 Windows」，實際上只要不動 Windows 分割區就不會刪除；另一個誤解是「GRUB 壞了就要重灌」，其實可用 Arch 安裝 USB 進入 live 環境，用 arch-chroot 進入系統重新安裝 GRUB；還有人以為「雙系統會讓電腦變慢」，實際上開機只選一個系統運行，兩個系統各自獨立，不會互相拖慢。

### 2. 指令與工具

以下操作在已安裝 Arch 的系統下執行，請謹慎，不要亂改開機設定。

安裝 os-prober 讓 GRUB 能偵測其他作業系統（Arch 預設關閉 os-prober）：

```bash
pacman -S os-prober
```

預期輸出：下載並安裝 os-prober 套件，完成後可協助 GRUB 偵測 Windows。

開啟 /etc/default/grub 編輯 GRUB 設定，常見項目：

```bash
GRUB_DEFAULT=0
GRUB_TIMEOUT=5
GRUB_CMDLINE_LINUX_DEFAULT="loglevel=3 quiet"
```

預期輸出：這是設定檔內容，`GRUB_DEFAULT=0` 表示預設選第一個項目，`GRUB_TIMEOUT=5` 表示開機選單顯示 5 秒，`GRUB_CMDLINE_LINUX_DEFAULT` 是傳給 Linux 核心的參數。

啟用 os-prober（編輯 /etc/default/grub 加入）：

```bash
GRUB_DISABLE_OS_PROBER=false
```

預期輸出：在設定檔加入此行後，GRUB 產生選單時會偵測其他作業系統（如 Windows），將它們加入開機選單。

重新產生 GRUB 開機選單設定（改 /etc/default/grub 後務必執行）：

```bash
grub-mkconfig -o /boot/grub/grub.cfg
```

預期輸出：顯示 `Generating grub configuration file ...`，並列出偵測到的作業系統（如 Found Windows 10 on /dev/sda2、Found Arch Linux），寫入 /boot/grub/grub.cfg。

安裝 GRUB 到 EFI 分割區（UEFI 範例，需先將 ESP 掛載到 /boot/efi）：

```bash
grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=GRUB
```

預期輸出：顯示 `Installing for x86_64-efi platform.` 與 `Installation finished. No error reported.`，表示開機程式已安裝到 EFI 分割區。

查看 EFI 開機項目與啟動順序：

```bash
efibootmgr
```

預期輸出：列出各開機項目，如 `Boot0000* Windows Boot Manager`、`Boot0001* GRUB`，以及 `BootOrder: 0000,0001` 表示開機優先順序。

變更 EFI 開機順序，讓 GRUB 優先開機（範例，依實際編號調整）：

```bash
efibootmgr -o 0001,0000
```

預期輸出：通常無顯示，表示已將開機順序改為 GRUB 在前、Windows 在後，下次開機會先顯示 GRUB 選單。

### 3. 作業

1. 用自己話說明什麼是雙系統，以及開機時 GRUB 選單的作用是什麼。
2. 說明 EFI 系統分割區（ESP）是什麼，以及為什麼 Arch 與 Windows 可以共用同一個 ESP。
3. 安裝完 Arch 後若開機選單沒出現 Windows，可能的原因有哪些？應該怎麼解決？
4. 編輯 `/etc/default/grub` 之後要執行什麼指令才能讓設定生效？若改錯了，有什麼風險？
5. 若 GRUB 壞掉導致無法開機，可以用什麼方式修復？請說明大致步驟。

### 4. 分級提示

提示一：雙系統是一台電腦裝兩個以上作業系統，開機時由 GRUB 開機管理程式顯示選單，讓你選擇進入 Windows 或 Arch，兩個系統各自佔用不同分割區，平時互不干擾。

提示二：ESP（EFI 系統分割區）是 UEFI 開機用來存放開機管理程式的分割區，通常為 FAT32；Arch 與 Windows 可共用同一個 ESP，各自開機檔案放在不同子資料夾，不會衝突。

提示三：開機選單沒 Windows 常見原因是 Arch 預設關閉 os-prober，需安裝 os-prober、在 /etc/default/grub 設 `GRUB_DISABLE_OS_PROBER=false`，再執行 `grub-mkconfig -o /boot/grub/grub.cfg` 重新產生選單。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 雙系統是一台電腦安裝兩個以上作業系統（例如 Windows 與 Arch），開機時 GRUB 選單讓你選擇進入哪一個，兩個系統各自獨立、互不干擾。
2. ESP 是 UEFI 開機用來存開機管理程式的分割區（通常 FAT32）；Arch 與 Windows 各自開機檔案放在 ESP 下不同子資料夾，所以可共用同一個 ESP，不會互相干擾。
3. 常見原因是 os-prober 被關閉或未安裝，導致 GRUB 不偵測 Windows；解決方式是安裝 os-prober、在 /etc/default/grub 加入 GRUB_DISABLE_OS_PROBER=false、執行 grub-mkconfig 重新產生選單；若 Windows 開機項目在 EFI 被覆寫，可用 efibootmgr 調整開機順序。
4. 改 /etc/default/grub 後必須執行 `grub-mkconfig -o /boot/grub/grub.cfg` 才能讓設定寫入 grub.cfg 生效；若設錯參數（例如錯誤的核心參數）可能導致開機卡住或無法進入系統，此時可用 live USB 進入 live 環境修復。
5. 用 Arch 安裝 USB 進入 live 環境，將新系統分割區掛載到 /mnt（含 ESP 掛到 /mnt/boot/efi），用 arch-chroot /mnt 進入新系統，重新執行 grub-install 與 grub-mkconfig，再重開機即可修復 GRUB。

</details>

### 完成前檢查清單

- 能用自己話說明雙系統與 GRUB 開機選單的作用
- 理解 ESP 是什麼，並知道 Arch 與 Windows 可共用同一個 ESP
- 知道開機選單沒 Windows 常因 os-prober 未開啟，並知道解決方式
- 知道改 /etc/default/grub 後要執行 grub-mkconfig 才生效，並明白改錯風險
- 說明 GRUB 壞掉時可用 live USB + arch-chroot 修復的步驟
- 已完成所有作業並參閱參考作答自行檢查


---

[← 上一課：入門 14](lesson14.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 16 →](lesson16.html)
