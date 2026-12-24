---
layout: page
title: "入門 11：KDE 桌面日常（設定、輸入法、截圖、剪貼簿）"
---

### 1. 概念講解

KDE Plasma 是 Linux 上常見的桌面環境，負責顯示視窗、工作列、選單與通知。Arch Linux 預設不安裝桌面環境，安裝完成後若要使用 KDE，需自行安裝 plasma 與相關套件。桌面環境不是作業系統的核心，它是跑在 Linux 之上的應用層程式，重開機或重新啟動 Plasma 不會刪除你的檔案。

日常什麼時候用到？開機後進入桌面、透過系統設定調整螢幕解析度、輸入法、佈景主題；使用截圖工具擷取畫面、使用剪貼簿歷程貼上之前複製的內容。CTF 時常需要截圖紀錄題目、複製 flag 到剪貼簿，這些操作都屬於桌面日常。

常見誤解以為「設定」改錯了就壞了，實際上大部分桌面設定只影響使用者自己的環境，重設或新建使用者即可恢復；不會導致系統無法開機。另一個誤解以為 Linux 沒有好用的截圖與剪貼簿工具，KDE 內建的 Spectacle 與 Klipper 都很完整。

危險操作方面，不建議在 `/etc` 或系統檔案亂改權限（chmod/chown），也不要隨意刪除 `~/.config` 裡的 Plasma 設定檔，否則可能導致桌面設定異常。輸入法設定若衝突，最多只會打不出中文，不會損壞系統。

KDE Plasma 的強項在於高度客製化：佈景主題、視窗飾板、圖示、小工具（Widget）都可更改，適合喜歡調整桌面的 Arch 用戶。但過度安裝第三方佈景主題或 Plasma 小工具，偶爾會導致視窗顯示異常，遇到問題時可先切換回預設佈景主題排除。

### 2. 指令與工具

在 Arch 上安裝 KDE Plasma 與常用桌面工具：

```bash
sudo pacman -S plasma konsole dolphin spectacle klipper
```

預期輸出會顯示要下載與安裝的套件清單，詢問是否繼續，輸入 `Y` 即可。

安裝 fcitx5 與中文輸入法：

```bash
sudo pacman -S fcitx5-im fcitx5-configtool fcitx5-chinese-addons
```

設定環境變數，編輯 `~/.xprofile`（若不存在則建立）：

```bash
nano ~/.xprofile
```

加入以下內容：

```text
export GTK_IM_MODULE=fcitx
export QT_IM_MODULE=fcitx
export XMODIFIERS=@im=fcitx
```

預期沒有輸出，儲存後重新登入或重啟圖形介面才會生效。

啟動 fcitx5 並設定輸入來源：

```bash
fcitx5 &
```

預期在系統列（右下角）出現 fcitx5 圖示，點選可切換輸入法。

截圖工具 Spectacle，從選單啟動或執行：

```bash
spectacle
```

預期開啟視窗，可選擇全螢幕、視窗或區域截圖，預設儲存於 `~/Pictures`。

剪貼簿 Klipper 通常隨 Plasma 自動啟動，系統列出現剪貼簿圖示，點選可查看複製歷程，點選任一項目即可重新貼上。

KDE 系統設定（systemsettings5）是集中管理桌面的地方，可從應用程式選單開啟，或執行：

```bash
systemsettings5
```

預期開啟視窗，左側分類包括人員化、裝置、網路、啟動與關機、工作區等。例如進入「人員化 → 區域設定」可調整語言與格式，「裝置 → 螢幕編輯」可調整解析度與縮放。這些設定只改變你自己的桌面環境，不會影響其他使用者。

### 3. 作業

1. 安裝 KDE Plasma 與 Spectacle，執行截圖並說明截圖預設儲存的資料夾路徑。
2. 安裝 fcitx5 並編輯 `~/.xprofile` 加入三個 IM_MODULE 環境變數，說明每個變數的作用。
3. 開啟 Klipper，複製三段不同文字，說明如何從剪貼簿歷程中貼上第二段文字。
4. 列出兩件「不應該」在 KDE 桌面做的危險操作，並說明後果。
5. 說明 Plasma 桌面環境與 Linux 核心的關係，重啟 Plasma 會不會刪除個人檔案。

### 4. 分級提示

提示一：Spectacle 截圖後預設會把圖片放在 `~/Pictures`，可在軟體設定裡更改。

提示二：fcitx5 的三個環境變數分別對應 GTK、Qt 與 X Window 的輸入法模組，缺一可能導致某些程式無法呼叫輸入法。

提示三：Klipper 歷程點選項目即可貼上；若找不到 Klipper，檢查系統列是否有隱藏圖示。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 安裝 `spectacle`，執行後選擇截圖模式，預設儲存於 `~/Pictures`（可於 Spectacle 設定確認）。
2. `GTK_IM_MODULE=fcitx` 供 GTK 程式使用 fcitx；`QT_IM_MODULE=fcitx` 供 Qt 程式使用；`XMODIFIERS=@im=fcitx` 告訴 X 伺服器使用 fcitx 作為輸入法。
3. 開啟 Klipper 視窗，歷程清單會列出最近複製的項目，滑鼠點選第二段文字即可貼上。
4. 不應隨意 `chmod/chown` `/etc` 系統檔（可能導致系統無法啟動或服務異常）；不應輕率刪除 `~/.config` 裡 Plasma 設定（可能導致桌面佈局亂掉，但個人檔案不會消失）。
5. Plasma 是跑在 Linux 核心之上的桌面環境（應用層），重啟 Plasma 僅重新啟動視窗管理程式，不會刪除個人檔案。

</details>

### 完成前檢查清單

- 會安裝 KDE Plasma 與桌面常用工具
- 能設定 fcitx5 中文輸入法與環境變數
- 會使用 Spectacle 截圖與 Klipper 剪貼簿
- 知道不應亂改系統檔案權限與刪除 Plasma 設定
- 理解桌面環境與 Linux 核心的關係


---

[← 上一課：入門 10](lesson10.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 12 →](lesson12.html)
