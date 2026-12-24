---
layout: page
title: "入門 7：系統服務 systemctl 與看 log（journalctl）"
---

### 1. 概念講解

系統服務（system service）是在背景持續執行的程式，不需要你手動開啟就會一直運作。常見的有網路管理、遠端登入、印表機、定時任務、防火牆等。這些服務在你登入桌面之前就開始運作，讓電腦開機後就能連上網路、接受登入請求。Arch Linux 預設使用 systemd 作為初始化系統，也就是開機後第一個啟動的程式，pid 為 1，負責啟動與管理系統上其他所有服務，並追蹤它們的狀態與日誌。

systemctl 是控制 systemd 的工具。你可以用它查看服務目前是否運行、手動啟動或停止一個服務，以及設定開機是否自動啟動。這裡有一個初學者常搞混的區別：「啟動（start）」只讓服務在現在這一次跑，重開機後就會消失；「開機自動啟動（enable）」才會把服務寫進開機清單，下次開機才會自動跑起來。如果你只執行 start 沒執行 enable，重開機後服務就不會自動回來，這是常見誤解之一。

journalctl 則是查看 systemd 記錄的日誌（log）。系統與各項服務執行時發生的錯誤、警告與一般訊息，都會記錄在這裡。當服務無法啟動、網路斷開或某個程式沒反應時，先看 journalctl，通常能找到原因。日誌會記錄時間戳，讓你知道問題發生的時間，對排除故障非常重要。

常見誤解以為重開機後日誌就不見了，其實 journalctl 預設會將日誌儲存在 /var/log/journal（若系統有建立該目錄），重開後仍可查詢歷史日誌。另一個誤解以為只有 root 能看日誌，一般使用者也能查詢大部分與自己相關的服務日誌，但查看其他使用者的服務或系統核心日誌可能需要 sudo。

操作服務有風險：亂停關鍵服務（例如網路或 ssh）會導致斷線或無法登入，甚至讓你被鎖在電腦外；亂啟動不明來源的服務可能開啟不需要的連接埠，帶來安全風險。修改服務設定檔前請先備份，且只啟動你理解用途的服務。實作請只在自己的帳號與安全目錄進行，不要亂碰系統關鍵服務，以免不小心鎖住自己。

### 2. 指令與工具

查看所有正在執行的服務：
```bash
systemctl list-units --type=service --state=running
```
預期輸出：一份表格，每列為一個服務，欄位包括 UNIT、LOAD、ACTIVE、SUB、DESCRIPTION。ACTIVE 應顯示 `active`，SUB 顯示 `running`。你應該能看到像 NetworkManager、sshd、cronie 這樣的服務名稱，DESCRIPTION 欄位會說明每個服務幹什麼的。

檢查某個服務是否現在正在運行：
```bash
systemctl is-active sshd
```
預期輸出：只有一個字，`active` 表示運行中，`inactive` 表示停止。這比 `status` 簡潔，適合在腳本或快速確認時使用。

檢查某個服務是否設定為開機自動啟動：
```bash
systemctl is-enabled sshd
```
預期輸出：`enabled` 表示開機自動啟動，`disabled` 表示不自動啟動。這幫助你確認重開機後服務會不會回來。

查看單一服務的詳細狀態：
```bash
systemctl status sshd
```
預期輸出：最上方顯示服務名稱與狀態（`active: running` 或 `inactive: dead`），中間是最近幾行日誌，底部說明主程式 PID 與記憶體用量。重點看 `Active:` 那一行，若是 `active (running)` 代表服務正常運行。較長輸出會用分頁器顯示，按 q 離開。

啟動與停止服務（以 sshd 為例，不建議在實體機上亂停 ssh，否則會斷線）：
```bash
sudo systemctl start sshd
sudo systemctl stop sshd
```
執行完後再用 `systemctl status sshd` 或 `systemctl is-active sshd` 確認一次狀態有沒有改變。

設定開機自動啟動：
```bash
sudo systemctl enable sshd
sudo systemctl disable sshd
```
enable 與 disable 只改開機設定，不會立刻啟動或停止目前運行中的服務。若想立即啟動並設定開機自動啟動，可用 `sudo systemctl enable --now sshd`。

查看特定服務的日誌：
```bash
journalctl -u sshd -n 50
```
`-u` 指定服務名稱，`-n 50` 顯示最後 50 行。預期輸出為帶時間戳的日誌行，例如 `sshd[1234]: Accepted password for ...`，每行前面都有日期與時間。這讓你知道該服務最近發生了什麼。

即時追蹤新進日誌：
```bash
journalctl -f
```
執行後終端會保持開啟，新產生的日誌會即時出現，適合在排除問題時邊操作邊觀察。用 Ctrl+C 離開。

只看錯誤層級的日誌：
```bash
journalctl -p err -n 100
```
`-p err` 只顯示錯誤（error）及更嚴重層級（如 crit、alert、emerg）的訊息，幫你快速找出問題根源，不被大量一般訊息干擾。

查看本次開機以來的日誌：
```bash
journalctl -b
```
`-b` 只顯示當前開機週期的日誌，不包含上次開機前的記錄，適合排除「這次開機後剛發生」的問題。

### 3. 作業

1. 執行 `systemctl list-units --type=service --state=running`，列出三個你認得的服務名稱，並用自己話說明每個服務大概負責什麼。
2. 用 `systemctl is-active` 與 `systemctl is-enabled` 分別檢查 sshd，記下兩個輸出結果，並解釋它們的差別。
3. 用 `systemctl status` 查看一個非關鍵服務（例如 cups 印表服務），抄錄 `Active:` 那一行的結果，並說明它目前是運作中還是停止。
4. 用 `journalctl -u <某服務> -n 20` 查看該服務最近 20 行日誌，找出其中一行帶時間戳的訊息，並說明時間與內容大意。
5. 用 `journalctl -p err -n 30` 列出系統最近的錯誤日誌，若輸出為空，請說明這代表什麼意義。

### 4. 分級提示

提示一：service 名稱不確定時，先用 `list-units` 列出來，再從中挑一個你認得的名稱操作；Tab 鍵可補全服務名稱。

提示二：`systemctl status` 的較長輸出會用分頁器顯示，按 q 離開；`-n` 參數控制顯示的行數。

提示三：journalctl 查不到東西時，先確認有加 sudo，以及服務名稱有沒有打錯；若只想看這次開機後的記錄，加上 `-b` 參數。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 常見服務：NetworkManager（網路連線管理）、sshd（遠端登入）、cronie（定時執行任務）。`Active: active (running)` 即代表正常。
2. `is-active` 輸出 `active` 或 `inactive`，代表現在是否運行；`is-enabled` 輸出 `enabled` 或 `disabled`，代表開機是否自動啟動。兩者獨立，一個服務可以現在運行但開機不自動啟動。
3. `Active: inactive (dead)` 代表該服務目前沒在跑；`active (running)` 代表正常運作。
4. 範例行：`Mar 10 09:15:23 arch sshd[567]: Accepted publickey for user from 192.168.1.5`，表示某時刻有人以金鑰登入。
5. 若輸出為空，代表近期沒有錯誤層級的日誌，系統較穩定，沒有嚴重問題需要處理。

</details>

### 完成前檢查清單
- 能分辨 systemctl start 與 enable 的差別
- 會用 systemctl is-active 與 is-enabled 快速檢查狀態
- 會用 journalctl -u 查指定服務日誌
- 會用 journalctl -p err 快速定位錯誤
- 未亂停網路或 ssh 等關鍵服務


---

[← 上一課：入門 6](lesson6.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 8 →](lesson8.html)
