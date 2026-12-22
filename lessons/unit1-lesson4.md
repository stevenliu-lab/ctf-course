---
layout: page
title: "Lesson 4：Port（22/53/80/443 對照）"
---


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
> 先不用做：等讀到 Lesson 9、重跑 Bandit 0-13 拿到密碼後再一起做，這裡先看概念就好。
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

[← 上一課：Lesson 3 TCP vs UDP](unit1-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 5 綜合實作 →](unit1-lesson5.html)
