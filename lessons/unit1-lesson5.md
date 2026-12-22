---
layout: page
title: "Lesson 5：綜合實作（串起 IP/子網路/DNS/TCP-UDP/Port，nmap 掃 port 與 Bandit 13-17）"
---


### 1. 概念講解

這一課把前四課的知識全部串起來，目標只有一個：讓你懂得「怎麼找到一台遠端電腦，並連到它身上正確的服務」。

你需要先知道對方的 IP 位址，確認它和你是不是在同一個子網路裡；再透過 DNS 把網域名稱轉成 IP；判斷該服務用 TCP 還是 UDP；最後鎖定對應的 Port 埠建立連線。以 Bandit 13-17 為例，你會用到 ssh（TCP 22）、nc（TCP/UDP 測試）、openssl s_client（TLS over TCP）、nmap（埠掃描）等工具，逐關突破。

生活例子：就像你要去拜訪一間公司，你先查公司地址（IP），確認是不是和你在同一個園區（子網路），打總機問對方電話（DNS），確認要找哪個部門（Port），最後決定是打電話還是親自去（TCP/UDP），才能完成任務。

為什麼要這麼麻煩？因為網路上有數以億計的裝置，光知道 IP 還不夠，一台電腦上可能同時跑著幾十個服務，Port 就像房門號碼，告訴你該敲哪扇門；TCP 跟 UDP 則是兩種不同的對話規則，TCP 會確認對方有收到訊息，適合傳重要資料；UDP 則只管發不確認，適合串流或遊戲。沒有這些，你就不知道該連哪台機器、哪個連接埠、用什麼規則溝通。

常見誤解：以為知道 IP 就能連上任何服務，其實 Port 沒開或防火牆擋住都連不上；以為所有服務都用 TCP，其實 DNS 查詢常用 UDP；以為 nmap 掃出 open 就代表能登入，其實 open 只代表埠有服務在聽，還需要正確帳號密碼才能進入。

跟 CTF 的關係：幾乎每個網路類 CTF 關卡都逃不過「找 IP、查 Port、選協定、連上去」這四個步驟。nmap 掃 port 是偵察的第一步，掌握 TCP/UDP 與 Port 的概念，才能在 CTF 現場快速判斷該用 ssh、nc 還是 openssl 去連目標，這也是後面 Bandit 關卡能順利過關的基礎。

### 2. 指令範例（Arch Linux）

掃描本機開放的 TCP 埠（需先安裝 nmap：`sudo pacman -S nmap`）：

```bash
nmap -p 22,53,80,443 localhost
```

這會檢查本機 22、53、80、443 四個常見埠，顯示哪些是 open（開放）、closed（關閉）或 filtered（被擋），幫你確認哪些服務正在運行。

掃描較大的埠區間（像 Bandit 16 那種非標準 SSH 埠可能藏的地方）：

```bash
nmap -p 31000-32000 localhost
```

這會逐一檢查 31000 到 32000 之間的所有埠，找出這段區間內哪些埠有服務在監聽，適合用來找藏匿的非預設服務。

以 SSH 連入 Bandit（TCP 22，指定私有金鑰）：

```bash
ssh -i 私有金鑰檔 -p 2220 bandit14@bandit.labs.overthewire.org
```

這會透過 TCP 2220 埠（非預設的 22）連線到 Bandit 伺服器，使用指定的私有金鑰做身分驗證，連上後就能進行該關卡的操作。

以 netcat 測試本機埠（TCP/UDP）：

```bash
nc -zv localhost 30000
```

這會測試本機 30000 埠是否開放，-z 代表只掃描不傳資料，-v 會顯示詳細結果，讓你知道該埠是否有服務回應，以及用的是 TCP 還是 UDP。

以 openssl 建立 TLS 連線（Bandit 15）：

```bash
openssl s_client -connect localhost:30001
```

這會對本機 30001 埠發起 TLS 加密連線，連線成功後你會看到伺服器的憑證資訊，並可在安全管道下收發資料，對應需要加密通訊的關卡。

### 3. 講義後作業

**概念驗證題**
1. 從 DNS 解析到建立 SSH 連線，中間經過哪幾個步驟？
2. `nmap` 掃描結果中，`open`、`closed`、`filtered` 各代表什麼？
3. Bandit 17 需透過非標準 SSH 埠連入，請說明指令應如何修改。

**Bandit 對應挑戰**
> 先不用做：等讀到 Lesson 9、重跑 Bandit 0-13 拿到密碼後再一起做，這裡先看概念就好。
- Bandit 17：使用 `ssh -p 2220 bandit17@bandit.labs.overthewire.org` 連入本機非標準 SSH 埠，並比對兩個密碼檔案的差異。

### 4. 分級提示與參考作答

**提示一**：DNS 先將網域轉成 IP，再依服務類型選擇 TCP 或 UDP 與對應 Port，最後建立連線傳輸資料。

**提示二**：`nmap` 的 `open` 表示埠開放且有服務回應，`closed` 表示埠關閉，`filtered` 表示被防火牆擋住無法判斷。SSH 非標準埠需用 `-p` 指定，例如 `-p 2220`。

**提示三**：`nc` 的 `-z` 只掃描不傳資料，適合快速確認某個埠是否開啟；`openssl s_client` 則用於建立加密連線，適合處理 TLS 服務。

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
