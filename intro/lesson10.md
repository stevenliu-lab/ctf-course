---
layout: page
title: "入門 10：遠端連線與 Tailscale 日常"
---

### 1. 概念講解

遠端連線是指從一台電腦，透過網路操作另一台電腦。在 Linux 世界，最常用的遠端連線工具是 SSH（Secure Shell，安全外殼）。SSH 會把你輸入的指令和畫面都加密，所以即使在咖啡廳的公共 Wi-Fi 上使用，別人也無法竊聽你的密碼或指令。

日常什麼時候用到？例如你架了一台家用伺服器、租了一台雲端主機，或者想從筆記型電腦連到另一台桌面電腦查檔案、跑程式。CTF 題目常把服務跑在遠端主機，你也需要 SSH 進去交互解題。

常見誤解以為 SSH 只是「遠端打字」，其實 SSH 還能傳檔案（scp、sftp）、轉接埠（Port Forwarding），甚至把遠端程式的畫面顯示在本機。

危險指令方面，SSH 本身不會刪除檔案，但你連上去後如果誤打 rm 或 dd，遠端主機的資料會立刻被刪除，且沒有回收站。安全做法：永遠不要把私密金鑰（私鑰）傳給別人或上傳到 GitHub；只對信任的主機輸入密碼；連線前先確認主機金鑰指紋，不要一昧地輸入 yes 忽略警告。

### 2. 指令與工具

在家目錄建立練習資料夾，不碰到系統核心設定：

```bash
mkdir -p ~/linux-intro/remote-practice
cd ~/linux-intro/remote-practice
pwd
```

預期輸出顯示目前路徑，例如 `/home/使用者/linux-intro/remote-practice`。

檢查本機是否已有 SSH 金鑰：

```bash
ls -la ~/.ssh/
```

如果沒有 `id_ed25519` 與 `id_ed25519.pub`，產生一組金鑰：

```bash
ssh-keygen -t ed25519 -C "你的email@example.com"
```

一路按 Enter 即可，預期輸出會顯示金鑰已儲存於 `~/.ssh/id_ed25519` 與 `.pub` 副本。

將公開金鑰複製到遠端主機（假設遠端使用者是 alice，主機是 example.com）：

```bash
ssh-copy-id alice@example.com
```

輸入遠端主機密碼後，預期輸出提示「Number of key(s) added: 1」，表示以後可用金鑰免密碼登入。

測試遠端登入：

```bash
ssh alice@example.com
```

預期直接進入遠端命令列，提示字元變成遠端主機的使用者名稱，輸入 `exit` 離開。

若沒有實體遠端主機，可先在本機練習 ssh 語法，或等有機會時再實作；不要隨便連到不認識的 IP。

Tailscale 是一種基於 WireGuard 的網狀 VPN，不需要開埠或設定公網 IP，就能讓裝置間安全互連。Arch 安裝方式：

```bash
sudo pacman -S tailscale
sudo systemctl enable --now tailscaled
sudo tailscale up
```

執行 `tailscale up` 後會給一個網址，用瀏覽器開啟並用 Google/GitHub 登入授權。預期輸出顯示「Success」並給你一個 Tailscale IP（例如 `100.x.y.z`）。

之後就能用該 IP 直接 ssh 連線，例如：

```bash
ssh alice@100.64.0.5
```

不需要設定防火牆或 port forwarding，適合筆電連回家用伺服器。

### 3. 作業

1. 在本機產生一組 ed25519 SSH 金鑰，並說明 `~/.ssh/id_ed25519` 與 `.pub` 各是什麼、哪個可以給別人。
2. 解釋 SSH 為什麼比 Telnet 安全，以及連線時出現「The authenticity of host can't be established」應該怎麼處理。
3. 安裝並啟用 Tailscale（若無法安裝，撰寫安裝步驟與預期指令），並記下你的 Tailscale IP。
4. 撰寫一段不超過 200 字的說明，描述你從筆電透過 Tailscale 連回家中伺服器的完整流程，並指出一個不應該做的安全風險行為。

### 4. 分級提示

提示一：SSH 金鑰分成私鑰（私密）與公開金鑰（可公開），私鑰絕對不要外洩。

提示二：Telnet 是明文傳輸，SSH 則加密；主機指紋首次連線時要仔細比對，不要盲目輸入 yes。

提示三：Tailscale 需要先啟動 tailscaled 服務，再執行 `tailscale up` 並用瀏覽器授權。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. `id_ed25519` 是私鑰，只存在自己電腦，不能給別人；`id_ed25519.pub` 是公開金鑰，可放到遠端主機的 `~/.ssh/authorized_keys`。
2. Telnet 密碼與資料皆為明文，易被竊聽；SSH 全程加密。主機指紋警告表示第一次連線該主機，應先確認指紋正確後再輸入 yes，避免中間人攻擊。
3. Arch 用 `sudo pacman -S tailscale`，啟用 `tailscaled` 服務，執行 `tailscale up`，依網址授權後取得 `100.x.y.z` 位址。
4. 流程：安裝 Tailscale → 啟動服務 → `tailscale up` 瀏覽器授權 → 取得 Tailscale IP → `ssh 使用者@TailscaleIP`。風險行為例如將私鑰傳給他人、或對不明主機盲目輸入 yes。

</details>

### 完成前檢查清單

- 了解 SSH 與 Telnet 的安全差異
- 會產生與使用 SSH 金鑰免密碼登入
- 能安裝並啟用 Tailscale，取得 Tailscale IP
- 知道私鑰不可外洩與主機指紋要比對
- 已在安全目錄練習相關指令


---

[← 上一課：入門 9](lesson9.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 11 →](lesson11.html)
