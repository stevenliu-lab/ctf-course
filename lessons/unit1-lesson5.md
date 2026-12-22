---
layout: page
title: "Lesson 5：綜合實作（串起 IP/子網路/DNS/TCP-UDP/Port，nmap 掃 port 與 Bandit 13-17）"
---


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
> 先不用做：等讀到 Lesson 9、重跑 Bandit 0-13 拿到密碼後再一起做，這裡先看概念就好。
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

[← 上一課：Lesson 4 Port](unit1-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 6 特殊檔名與隱藏檔 →](unit2-lesson1.html)
