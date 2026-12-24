---
layout: page
title: "入門 6：AUR、Flatpak 與 pip/pipx 差別"
---

### 1. 概念講解

Arch 的官方套件庫 pacman 雖然豐富，但還有很多軟體不在裡面，這時會用到 AUR、Flatpak、pip/pipx。它們各有目的，混用會造成系統混亂，所以要清楚差別。

AUR（Arch User Repository）是 Arch 社群維護的套件倉庫，裡面存的是 PKGBUILD（建置說明），不是編譯好的二進位檔。你下載 PKGBUILD 後用 makepkg 編譯安裝，或用 AUR 助手（例如 yay）自動處理。AUR 軟體由社群上傳，品質與安全性參差不齊，安裝前應先閱讀 PKGBUILD，不要執行來路不明的 curl | sudo bash 指令。

Flatpak 是跨發行版的通用套件格式，套件與運行環境（Runtime）打包在一起，以沙箱隔離運行，適合桌面軟體（瀏覽器、播放器、通訊軟體）與專有軟體。從 Flathub 安裝，不會汙染 Arch 系統檔，適合不想讓軟體碰到系統核心的情境。

pip 是 Python 的套件管理員，直接把 Python 函式庫安裝到系統環境，容易與 Arch 的 pacman 管理的 Python 套件衝突，甚至破壞系統工具（如某些需要特定 Python 版本的系統腳本）。pipx 則是為「Python 程式」設計，每個程式安裝在獨立的虛擬環境，不互相干擾，也不碰到系統 Python，適合安裝 black、flake8、httpie 這類 Python 寫的命令列工具。

日常選擇順序：先找 pacman（官方）→ 再找 Flatpak（桌面應用）→ 再找 AUR（社群建置）→ 最後才用 pipx（僅限 Python 命令列工具）。避免直接用 pip 安裝到系統環境。常見誤解以為「AUR 是官方套件庫」，實際上 AUR 是社群維護，安全性由使用者自己判斷；另一個誤解以為「Flatpak 安裝後就和系統一體」，Flatpak 應用與系統分離，儲存在 ~/.var/app，不會干擾 pacman 管理的檔案。

### 2. 指令與工具

在家目錄練習，不碰到系統核心設定。

安裝 AUR 助手 yay（若系統未預載）：

git clone https://aur.archlinux.org/yay.git ~/yay
cd ~/yay
makepkg -si

預期輸出：編譯安裝過程，顯示並詢問是否要繼續安裝相依套件，輸入 Y，完成後 yay 指令可用。

搜尋 AUR 套件（不需要安裝，僅示範）：

yay -Ss neovim-nightly

預期輸出：列出 AUR 中名稱或說明含 neovim-nightly 的套件，顯示套件名稱與版本。

用 yay 安裝 AUR 套件（僅示範，不需真的執行可跳過實際安裝）：

yay -S neovim-nightly

預期輸出：yay 會下載 PKGBUILD、顯示檔案內容供檢閱、編譯安裝，過程中會多次詢問確認。

列出已安裝的 AUR / 外來套件（不在官方庫的）：

yay -Qm

預期輸出：列出透過 AUR 安裝的套件名稱與版本，若沒有則無輸出。

安裝 Flatpak（需先安裝 flatpak 與加入 Flathub，此處假設已準備好）：

flatpak install flathub org.gimp.GIMP

預期輸出：顯示要安裝的應用與運行環境大小，詢問確認，輸入 y，下載並安裝到 ~/.var/app。

搜尋 Flatpak 應用：

flatpak search gimp

預期輸出：列出 Flathub 中名稱或說明含 gimp 的應用，顯示應用 ID 與說明。

執行與列出 Flatpak 應用：

flatpak run org.gimp.GIMP
flatpak list

預期輸出：flatpak run 啟動 GIMP 圖形介面；flatpak list 列出已安裝應用名稱與版本。

安裝 Python 命令列工具用 pipx：

pipx install black

預期輸出：建立獨立虛擬環境，安裝 black 與其依賴，最後顯示 black 可在 ~/.local/bin 使用。

列出 pipx 安裝的工具：

pipx list

預期輸出：列出 black 等已安裝的 Python 應用與版本。

### 3. 作業

1. 用三句話說明 AUR、Flatpak、pipx 分別適用什麼類型的軟體，並說明安裝軟體時應優先查哪個來源。
2. 說明安裝 AUR 套件前為什麼要先閱讀 PKGBUILD，以及為什麼不應該隨便執行 curl | sudo bash。
3. 說明直接用 pip 安裝 Python 函式庫到系統環境會帶來什麼風險，pipx 如何避免這個問題。
4. 若你想安裝一個桌面圖形應用（例如圖像編輯器），在 Arch 上應該優先考慮哪個來源？為什麼？
5. 若你想安裝一個 Python 寫的命令列工具（例如 black），應該用 pipx 還是 pip？分別說明原因。

### 4. 分級提示

提示一：AUR 是 Arch 社群套件倉庫（PKGBUILD 建置），Flatpak 是跨版本沙箱桌面應用，pipx 是隔離安裝 Python 命令列工具。

提示二：AUR 軟體來自社群上傳，可能包含惡意程式碼，閱讀 PKGBUILD 能看出它會做什麼；curl | sudo bash 會直接下載並以 root 執行無法檢閱的腳本，風險極高。

提示三：pip 裝到系統環境可能覆寫 Arch 系統套件的 Python 函式庫，導致系統工具壞掉；pipx 給每個工具獨立虛擬環境，不互相干擾也不碰系統 Python。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. AUR 適用社群建置、不在官方庫的 Arch 軟體；Flatpak 適用跨版本桌面應用與沙箱隔離；pipx 適用 Python 命令列工具。優先查 pacman 官方庫，找不到再考慮 Flatpak/AUR，Python 工具才用 pipx。
2. PKGBUILD 記錄下載來源、建置步驟與安裝動作，閱讀可確認沒有惡意行為；curl | sudo bash 會直接以 root 權限執行遠端腳本，無法事先檢閱，可能植入後門。
3. pip 安裝到系統環境會與 pacman 管理的 python 套件版本衝突，可能覆寫系統工具依賴的函式庫，導致系統指令無法執行；pipx 將每個工具裝在獨立虛擬環境，不汙染系統 Python。
4. 優先考慮 Flatpak（從 Flathub），因為與系統隔離、不汙染 Arch 檔案、更新獨立，適合桌面圖形應用。
5. 用 pipx，因為它為每個 Python 工具建立獨立虛擬環境，不會與系統 python 套件衝突；pip 安裝到系統環境會汙染系統 Python，風險較高。

</details>

### 完成前檢查清單

- 能用三句話說明 AUR、Flatpak、pipx 各自適用的軟體類型
- 了解安裝軟體應優先 pacman → Flatpak → AUR → pipx 的順序
- 理解閱讀 PKGBUILD 的重要性，明白 curl | sudo bash 的風險
- 知道 pip 直接安裝到系統環境會與 pacman 衝突，pipx 提供獨立虛擬環境避免問題
- 能說明桌面應用選 Flatpak、Python 命令列工具選 pipx 的原因


---

[← 上一課：入門 5](lesson5.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 7 →](lesson7.html)
