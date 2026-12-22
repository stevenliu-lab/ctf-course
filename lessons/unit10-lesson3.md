---
layout: page
title: "Lesson 50：封包分析（Wireshark、tshark、追蹤串流）"
---

### 1. 概念講解

封包分析（packet analysis）是檢視網路上傳輸的資料封包，了解兩台電腦之間傳了什麼內容。在 CTF 的 Forensics 題目裡，你常會拿到一個封包擷取檔（通常副檔名是 .pcap 或 .pcapng），裡面記錄了網路通訊的細節，你的任務是從中找出旗標或線索。最常用的工具是 Wireshark，它有圖形介面，可以把封包列出來，讓你點選任一封包查看詳細內容；tshark 則是 Wireshark 的命令列版本，適合在終端機或腳本裡自動化處理封包。

網路通訊分很多層，常見的有 Ethernet、IP、TCP、HTTP 等。封包分析時你可以先用過濾條件（filter）只顯示你關心的協議，例如只看 HTTP 封包、只看某個 IP 的通訊，或只看某個連接埠。追蹤串流（follow stream）是把同一個連線的所有封包串起來，把切得零碎的資料重新組合成可讀的對話，這在找旗標時很有用，因為許多旗標就直接傳在 HTTP 或未加密的通訊裡。

這一課只教用自己的練習封包檔做分析，不會教去擷取或分析他人真實網路流量，也不會教去入侵任何網路。所有練習封包都由你自己建立或來自 CTF 公開練習題。常見誤解以為封包分析要看懂每一個位元，其實大部分時候只需用過濾條件找關鍵封包，再追蹤串流看內容即可；另一個誤解以為加密流量（HTTPS）能直接看內容，其實加密過的流量看不到明文，CTF 題目通常會用未加密的 HTTP 或弱加密來出題。

跟 CTF 的關係：Forensics 題目常給一個 .pcap 檔，旗標可能藏在 HTTP 請求、Cookie 或未加密的通訊內容裡，用 Wireshark 或 tshark 過濾與追蹤串流就能找到。這一課會讓你認得封包分析的基本工具與流程。

### 2. 指令與工具

安裝 Wireshark 與 tshark（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S wireshark-cli
```

若要用圖形介面 Wireshark，需額外安裝 wireshark-qt，並將使用者加入 wireshark 群組才能擷取封包（本課僅做離線分析練習，不擷取真實流量）：

```bash
sudo pacman -S wireshark-qt
sudo gpasswd -a $USER wireshark
```

準備一個練習封包檔（practice.pcapng），你可以從 CTF 公開練習平台下載範例封包，或用 tshark 從自己本機產生的簡單通訊擷取，不擷取任何他人網路流量。這裡示範用 tshark 讀取現有封包：

```bash
tshark -r practice.pcapng
```

用過濾條件只顯示 HTTP 封包，縮小範圍：

```bash
tshark -r practice.pcapng -Y http
```

追蹤 HTTP 串流，把同一個連線的請求與回應組合起來看（這會開啟 Wireshark 圖形介面，或在 tshark 裡用不同參數）：

```bash
tshark -r practice.pcapng --follow http
```

若有圖形介面 Wireshark，可用以下指令開啟封包檔（僅離線觀察，不擷取真實流量）：

```bash
wireshark practice.pcapng
```

在 Wireshark 裡，你可以點選封包、套用過濾條件（例如 `http`）、右鍵選擇「Follow」→「HTTP Stream」來追蹤串流，觀察通訊內容。

這些練習都在自己的電腦上處理自己的練習封包檔，不涉及擷取或分析他人真實網路流量。

### 3. 作業

取得一個公開練習用的 .pcap 或 .pcapng 封包檔（來自 CTF 平台），不要擷取他人真實流量。

用 `tshark -r 封包檔` 列出封包清單，觀察有哪些協議與通訊對象。

用 `tshark -r 封包檔 -Y http` 只顯示 HTTP 封包，縮小範圍找關鍵通訊。

用 `tshark --follow` 或 Wireshark 圖形介面追蹤 HTTP 串流，觀察請求與回應內容，尋找可能的旗標或線索。

嘗試用過濾條件只顯示某個 IP 或連接埠的封包，理解如何縮小分析範圍。

前往 picoCTF 找一個 Forensics 封包分析入門題目，只下載附件 .pcap 檔，嘗試用 tshark 與追蹤串流觀察，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：封包分析先用 `tshark -r` 列封包，再用 `-Y http` 等過濾條件縮小範圍，最後追蹤串流把同一連線資料組合起來看，旗標常藏在未加密的 HTTP 通訊內容裡。

**提示二**：用 `tshark -r 封包檔` 看封包清單，`-Y http` 只看 HTTP，`--follow http` 追蹤串流；圖形介面 Wireshark 可右鍵「Follow HTTP Stream」。這些都是離線觀察工具，不會擷取他人流量。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. `.pcap` / `.pcapng` 是封包擷取檔格式，記錄了網路通訊的細節，Wireshark 與 tshark 都能讀取。
2. 過濾條件（filter）可依協議（http）、IP 或連接埠縮小範圍，避免在成千上萬個封包中尋找。
3. 追蹤串流（follow stream）會把同一個 TCP 連線的所有封包依序組合，把零碎的資料還原成可讀的請求與回應對話，適合找旗標。
</details>

### 5. 完成勾選框

- [ ] Lesson 50 封包分析（Wireshark、tshark、追蹤串流）已完成

---

[← 上一課：Lesson 49 圖片隱寫（LSB、steghide、zsteg）](unit10-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 51 Log 分析（找異常登入、時間線） →](unit10-lesson4.html)
