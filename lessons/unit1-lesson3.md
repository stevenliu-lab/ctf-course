---
layout: page
title: "Lesson 3：TCP vs UDP（三次握手、可靠 vs 快速）"
---


### 1. 概念講解

TCP（Transmission Control Protocol）與 UDP（User Datagram Protocol）是兩種最常見的傳輸層協定，決定資料如何在網路上傳輸。

- **TCP**：連線導向、可靠傳輸。傳送前必須先經過「三次握手」（SYN → SYN-ACK → ACK）建立連線，資料會確認收到，遺失會重傳，順序也會重組。適合網頁瀏覽、檔案下載、SSH。
- **UDP**：無連線、盡力而為。直接發送資料包，不建立連線，不確認收到，也不重傳，速度快但可能丟包或順序錯亂。適合直播、線上遊戲、DNS 查詢。

生活例子：TCP 像「掛號信」，收件人簽收後寄件者才知道送到了，沒收到會再寄；UDP 像「明信片」，直接寄出不確認是否送達，速度快但可能遺失。

打 CTF 還要多知道三件事：

- **nmap 掃 TCP port** 就是利用三次握手：送 SYN，收到 SYN-ACK 代表 port 開著，收到 RST 代表關著。這叫 SYN scan，不用真的完成連線。
- **UDP 掃描很難判**：UDP 沒回應不代表 port 關著，可能是開著但不理你，所以 UDP 掃描又慢又不準，實戰通常先掃 TCP。
- **DNS 主要用 UDP 53**，但回應太大時會改用 TCP 53；HTTP/3（QUIC）則是跑在 UDP 上，自己在 UDP 之上重做可靠傳輸。所以「網頁=TCP」是大多數情況，不是絕對。

### 2. 指令範例（Arch Linux）

使用 `ss` 查看本機目前的 TCP/UDP 連線與監聽埠：

```bash
ss -tuln
```

僅看 TCP 連線：

```bash
ss -tn
```

測試 TCP 連線到遠端埠（以本機 SSH 為例）：

```bash
nc -zv localhost 22
```

### 3. 講義後作業

**概念驗證題**
1. TCP 三次握手的三個步驟分別是什麼？
2. 為什麼瀏覽網頁用 TCP，而線上遊戲常用 UDP？
3. 執行 `ss -tuln` 後，哪幾列是 TCP？哪幾列是 UDP？（觀察 proto 欄位）

**Bandit 對應挑戰**
> 先不用做：等讀到 Lesson 9、重跑 Bandit 0-13 拿到密碼後再一起做，這裡先看概念就好。
- Bandit 15：使用 `openssl s_client -connect localhost:30001` 透過 TLS（建基於 TCP 的加密連線）與伺服器通訊，體驗可靠連線上的加密傳輸。

### 4. 分級提示

**提示一**：TCP 三次握手分別是：客戶端發 SYN、伺服器回 SYN-ACK、客戶端回 ACK，握手完成後才開始傳資料。

**提示二**：`ss` 輸出中 `tcp` 代表 TCP 連線，`udp` 代表 UDP；`tuln` 參數分別代表 TCP、UDP、listening、numeric（不解析服務名稱）。

<details>
<summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>

1. SYN → SYN-ACK → ACK。
2. 網頁需要可靠傳輸（不能漏資料），所以用 TCP；線上遊戲在意即時性，寧可偶爾丟包也不能等待重傳，所以常用 UDP。
3. proto 欄位顯示 `tcp` 者為 TCP，`udp` 者為 UDP。
4. Bandit 15 需先與 30001 端口建立 TLS 連線，再輸入 Bandit 14 的密碼才能取得下一關。
</details>

### 5. 完成勾選框

- [ ] 課三 TCP vs UDP（三次握手、可靠 vs 快速）已完成

---

[← 上一課：Lesson 2 子網路 /24 與 DNS](unit1-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 4 Port →](unit1-lesson4.html)
