---
layout: page
---

# Unit 1：網路怎麼通

## 課程說明

學習電腦網路基礎：位址、子網路、DNS、傳輸協定與埠號，搭配 Bandit 網路段實作。每課皆可在 Arch Linux 終端機上動手驗證，建議搭配 Bandit 13-17 關卡完成。

---

## 課一：IP 位址（私有/公開、192.168）

### 1. 概念講解

每台接上網路的裝置都需要一個「IP 位址」，就像家庭戶籍地址一樣，讓資料包知道要送到哪裡。IP 位址分成兩大類：

- **公開 IP（Public IP）**：由網際網路服務供應商（ISP）分配，全球唯一，可以在網際網路上直接被找到。你家裡的路由器對外面就只有一個公開 IP。
- **私有 IP（Private IP）**：內部網路使用，只在同一個區域網路（LAN）內有效，外部無法直接連到。常見範圍包括 `192.168.x.x`、`10.x.x.x`、`172.16.x.x ~ 172.31.x.x`。

生活例子：把公開 IP 想像成「公司總機電話號碼」，任何人都可以撥；私有 IP 則像「公司內部分機號碼」，只有同一間公司內的人才能撥到。`192.168.1.5` 這種開頭的位址，就是典型的家庭 Wi-Fi 內網私有位址。

### 2. 指令範例（Arch Linux）

查看本機所有網路介面與 IP 位址：

```bash
ip addr
```

只列出本機擁有的 IPv4 位址（簡潔輸出）：

```bash
hostname -I
```

測試與另一台主機的連通性（以路由器常見網關為例）：

```bash
ping -c 4 192.168.1.1
```

### 3. 講義後作業

**概念驗證題**
1. `192.168.50.10` 是公開 IP 還是私有 IP？為什麼？
2. 執行 `ip addr` 後，你找到本機的私有 IP 是什麼？介面名稱（如 `enp3s0`、`wlp2s0`）是什麼？
3. 兩台分別擁有 `192.168.1.10` 與 `10.0.0.5` 的電腦，能直接互相 ping 通嗎？為什麼？

**Bandit 對應挑戰**
- Bandit 13：使用 `ssh -i 私有金鑰檔 -p 2220 bandit14@bandit.labs.overthewire.org` 登入，體驗 SSH 與私有金鑰的連線。

### 4. 分級提示

**提示一**：私有 IP 位址有固定的保留範圍，開頭三段是 `192.168` 幾乎一定屬於內網；公開 IP 則由 ISP 分配，不在這些保留範圍內。

**提示二**：`hostname -I` 只列 IP，`ip addr` 則能看到介面名稱與子網路遮罩（CIDR）。兩台主機若不在同一個子網路，需要經過路由器轉寄才能通訊。

<details>
<summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>

1. 私有 IP，屬於 `192.168.0.0/16` 保留範圍，只在區域網路內有效。
2. 視實際執行結果而定，常見介面為 `enp3s0`（有線）或 `wlp2s0`（無線）。
3. 不能直接通訊，它們處於不同子網路，必須透過預設閘道（路由器）轉寄。
4. Bandit 13 關鍵在於 `ssh -i` 指定私有金鑰檔案，權限需設為 `600` 才能被 ssh 接受。
</details>

### 5. 完成勾選框

- [ ] 課一 IP 位址（私有/公開、192.168）已完成

---

## 課二：子網路 /24 與 DNS（同網段判斷、網址轉 IP）

### 1. 概念講解

子網路（Subnet）用來劃分較小的網路範圍。最常見的 `/24` 表示前 24 個位元是網路編號，最後 8 個位元是主機編號。換句話說，`192.168.1.0/24` 內的所有主機，前三段（`192.168.1`）必須相同，才算「同一個網段」，可以直接互相通訊；若前三段不同，就必須透過路由器轉寄。

DNS（Domain Name System）則是網際網路的「電話簿」，把人類好讀的網域名稱（如 `google.com`）轉換成機器看得懂的 IP 位址（如 `142.250.x.x`）。瀏覽器在連線前，會先向 DNS 伺服器查詢該網域對應的 IP。

生活例子：子網路就像「同一棟大樓的同一個樓層」，同層同房間號碼段的人可以直接說話；不同樓層就要經過大樓管理處（路由器）轉交。DNS 就像「查電話簿找電話號碼」，你知道對方名字，卻不知道號碼，需要先查。

### 2. 指令範例（Arch Linux）

查詢網域名稱對應的 IP：

```bash
dig +short google.com
```

查看完整 DNS 查詢過程：

```bash
dig google.com
```

測試與網域的連通性：

```bash
ping -c 3 archlinux.org
```

查看本機介面的 CIDR 網段（配合 `ip addr` 觀察 `/24` 遮罩）：

```bash
ip -br addr
```

### 3. 講義後作業

**概念驗證題**
1. `192.168.1.10` 與 `192.168.1.200` 是否同網段（/24）？為什麼？
2. `192.168.1.10` 與 `192.168.2.10` 是否同網段？若要互通，需要什麼設備？
3. 執行 `dig +short example.com` 得到的 IP 是什麼？它與 `ping example.com` 顯示的 IP 是否一致？

**Bandit 對應挑戰**
- Bandit 14：透過 `nc localhost 30000` 將 Bandit 13 取得的密碼送往本機 30000 端口，取得下一關密碼。

### 4. 分級提示

**提示一**：/24 子網路只比對 IP 的前三段（前三個八位組），第四段可以不同，仍屬同一網段。

**提示二**：`dig` 預設會使用 `/etc/resolv.conf` 設定的 DNS 伺服器；若無法解析，可嘗試 `dig @8.8.8.8 google.com` 指定 Google 的公共 DNS。

<details>
<summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>

1. 是，前三段皆為 `192.168.1`，屬同一 /24 網段。
2. 不是，前三段不同（`192.168.1` vs `192.168.2`），需透過路由器/預設閘道轉寄。
3. 視當下 DNS 解析結果而定；`ping` 也會先做 DNS 解析，通常 IP 一致，但若採用負載平衡或 CDN，不同查詢時可能得到不同 IP。
4. Bandit 14 需將密碼經 `nc` 傳送到本機 30000 端口，伺服器會回覆下一關密碼。
</details>

### 5. 完成勾選框

- [ ] 課二 子網路 /24 與 DNS（同網段判斷、網址轉 IP）已完成

---

## 課三：TCP vs UDP（三次握手、可靠 vs 快速）

### 1. 概念講解

TCP（Transmission Control Protocol）與 UDP（User Datagram Protocol）是兩種最常見的傳輸層協定，決定資料如何在網路上傳輸。

- **TCP**：連線導向、可靠傳輸。傳送前必須先經過「三次握手」（SYN → SYN-ACK → ACK）建立連線，資料會確認收到，遺失會重傳，順序也會重組。適合網頁瀏覽、檔案下載、SSH。
- **UDP**：無連線、盡力而為。直接發送資料包，不建立連線，不確認收到，也不重傳，速度快但可能丟包或順序錯亂。適合直播、線上遊戲、DNS 查詢。

生活例子：TCP 像「掛號信」，收件人簽收後寄件者才知道送到了，沒收到會再寄；UDP 像「明信片」，直接寄出不確認是否送達，速度快但可能遺失。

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

## 課四：Port（22/53/80/443 對照）

### 1. 概念講解

IP 位址找到的是「哪一台電腦」，而 Port（埠號）則找到的是該電腦上「哪一個服務」。一個 IP 最多可有 65535 個埠號，常見服務有預設埠：

| 埠號 | 協定 | 服務 | 說明 |
|------|------|------|------|
| 22 | TCP | SSH | 安全遠端登入，Bandit 關卡皆透過此連入 |
| 53 | TCP/UDP | DNS | 網域名稱解析 |
| 80 | TCP | HTTP | 一般網頁（未加密） |
| 443 | TCP | HTTPS | 加密網頁（TLS/SSL） |

生活例子：IP 位址像是「大樓地址」，Port 則像是「房間號碼」。同一個地址裡，22 號房間是前台（SSH），53 號房間是櫃檯（DNS），80/443 號房間是展示廳（網頁）。

### 2. 指令範例（Arch Linux）

查看本機哪些埠正在監聽：

```bash
ss -tuln
```

掃描本機常見 TCP 埠是否開放：

```bash
nc -zv localhost 22 53 80 443
```

查詢本機所有 IP：

```bash
hostname -I
```

### 3. 講義後作業

**概念驗證題**
1. 你想透過 SSH 登入遠端主機，應該連哪個埠？
2. DNS 查詢通常使用哪個埠？它是 TCP 還是 UDP？
3. 瀏覽 `https://archlinux.org` 時，瀏覽器會連到伺服器哪個埠？

**Bandit 對應挑戰**
- Bandit 16：使用 `nmap -p 31000-32000 localhost` 掃描本機 31000~32000 區間，找出開放的埠與運行的服務，為下一關準備。

### 4. 分級提示

**提示一**：SSH 的標準埠是 22，DNS 預設多用 UDP 53，HTTPS 加密網頁則是 443。

**提示二**：`nc -zv` 的 `z` 表示 zero-I/O mode（只掃描不傳資料），`v` 表示 verbose（顯示詳細結果），適合快速確認哪些埠開放。

<details>
<summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>

1. 埠號 22（SSH）。
2. 埠號 53，主要使用 UDP（區域傳輸等特殊情況才會用 TCP）。
3. 埠號 443（HTTPS）。
4. Bandit 16 需搭配 nmap 掃描特定埠區間，找出開啟且運行 SSL/TLS 服務的埠，準備下一關連線。
</details>

### 5. 完成勾選框

- [ ] 課四 Port（22/53/80/443 對照）已完成

---

## 課五：綜合實作（串起 IP/子網路/DNS/TCP-UDP/Port，nmap 掃 port 與 Bandit 13-17）

### 1. 概念講解

這一課把前四課的知識串起來：你需要知道目標的 IP 位址、確認是否同網段、透過 DNS 解析網域、判斷使用 TCP 還是 UDP、並鎖定正確的 Port 連線。以 Bandit 13-17 為例，你會用到 `ssh`（TCP 22）、`nc`（TCP/UDP 測試）、`openssl s_client`（TLS over TCP）、`nmap`（埠掃描）等工具，逐關突破。

生活例子：就像去參訪一間公司，你先查公司地址（IP）、確認是否在同一個園區（子網路）、查總機電話（DNS）、確認要找哪個部門（Port）、最後選擇打電話還是親自去（TCP/UDP），完成任務。

### 2. 指令範例（Arch Linux）

掃描本機開放的 TCP 埠（需先安裝 nmap：`sudo pacman -S nmap`）：

```bash
nmap -p 22,53,80,443 localhost
```

掃描較大埠區間（如 Bandit 16 所需）：

```bash
nmap -p 31000-32000 localhost
```

以 SSH 連入 Bandit（TCP 22，指定私有金鑰）：

```bash
ssh -i 私有金鑰檔 -p 2220 bandit14@bandit.labs.overthewire.org
```

以 netcat 測試本機埠（TCP/UDP）：

```bash
nc -zv localhost 30000
```

以 openssl 建立 TLS 連線（Bandit 15）：

```bash
openssl s_client -connect localhost:30001
```

### 3. 講義後作業

**概念驗證題**
1. 從 DNS 解析到建立 SSH 連線，中間經過哪幾個步驟？
2. `nmap` 掃描結果中，`open`、`closed`、`filtered` 各代表什麼？
3. Bandit 17 需透過非標準 SSH 埠連入，請說明指令應如何修改。

**Bandit 對應挑戰**
- Bandit 17：使用 `ssh -p 2220 bandit17@bandit.labs.overthewire.org` 連入本機非標準 SSH 埠，並比對兩個密碼檔案的差異。

### 4. 分級提示

**提示一**：DNS 先將網域轉 IP，再依服務類型選擇 TCP/UDP 與對應 Port，最後建立連線傳輸資料。

**提示二**：`nmap` 的 `open` 表示埠開放且有服務回應，`closed` 表示埠關閉，`filtered` 表示被防火牆擋住無法判斷。SSH 非標準埠需用 `-p` 指定。

<details>
<summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>

1. 先 DNS 解析網域取得 IP → 判斷同網段與路由 → 選擇協定（SSH 用 TCP）→ 連線至指定 Port（22）→ 進行應用層握手與驗證。
2. open：埠開放，有服務監聽；closed：埠關閉，無服務；filtered：封包被防火牆阻擋，狀態不明。
3. 使用 `ssh -p 2220 bandit17@bandit.labs.overthewire.org`，`-p` 指定非預設的 2220 埠。
4. Bandit 17 需透過 `diff` 比對本機兩個密碼相關檔案，找出不同之處即為下一關線索（不直接列出密碼）。
</details>

### 5. 完成勾選框

- [ ] 課五 綜合實作（串起所有概念，nmap 掃 port 與 Bandit 13-17）已完成

---

## 參考資源

- [Computer Networks（6 課）](https://noalabs.org/computer-networks)
- [Learn Networking（20 課）](https://elnouracademy.org/en/networking/)
- Arch Linux Wiki：[Network configuration](https://wiki.archlinux.org/title/Network_configuration)
