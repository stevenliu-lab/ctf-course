---
layout: page
title: "Lesson 52：記憶體與磁碟鑑識概念（Volatility 入門）"
---

### 1. 概念講解

記憶體鑑識（memory forensics）是分析電腦記憶體（RAM）的快照，找出當時運行了什麼程式、開了什麼網路連線、有沒有惡意程式隱藏在記憶體裡。磁碟鑑識（disk forensics）則是分析硬碟或 SSD 上的檔案與資料，找出已刪除的檔案、瀏覽紀錄或殘留資料。兩者都屬於 Forensics 的進階主題，因為記憶體斷電就會消失，磁碟資料又可能被覆寫，時機與處理方式都很重要。

Volatility 是最知名的記憶體鑑識工具，可以分析記憶體快照檔（通常是 .dmp 或 .raw 格式），列出當時的行程（processes）、網路連線、開機項目等，幫助調查員找出可疑活動。磁碟鑑識常用的工具包括 sleuthkit 與 autopsy，但這一課只介紹 Volatility 的基本概念與常見指令，不會教你去分析他人電腦的記憶體或磁碟。

這一課只教概念與離線練習，練習用公開的範例記憶體快照（來自 CTF 平台或教學資源），不會教你去 dump 他人電腦的記憶體或查詢真實個資。常見誤解以為記憶體鑑識一定要現場抓記憶體，其實 CTF 題目通常直接給你一個記憶體快照檔，你只需要用 Volatility 分析那個檔案；另一個誤解以為刪除的檔案就完全沒了，其實磁碟上可能仍有殘留，但這需要較專業的工具，入門只要知道概念即可。

跟 CTF 的關係：Forensics 進階題目常給一個記憶體快照檔，要你用 Volatility 找出可疑行程、提取隱藏的檔案或找出旗標。這一課會讓你認得 Volatility 的基本用法與記憶體鑑識能查什麼。

### 2. 指令與工具

安裝 Volatility 3（Arch Linux 可從 AUR 安裝，或依官方說明安裝 Python 套件）：

```bash
# 範例：依 Volatility 官方文件安裝 volatility3
pip3 install volatility3
```

準備一個公開練習用的記憶體快照檔（memdump.raw），從 CTF 平台或教學資源下載，不要自己去 dump 他人電腦的記憶體：

```bash
# 僅示範，實際需自行從公開練習來源取得 memdump.raw
ls -lh memdump.raw
```

用 Volatility 列出記憶體快照中的行程清單（windows.pslist 是 Volatility 3 的常見插件）：

```bash
volatility -f memdump.raw windows.pslist
```

用 Volatility 列出網路連線紀錄（windows.netstat）：

```bash
volatility -f memdump.raw windows.netstat
```

用 Volatility 顯示記憶體快照的基本資訊（imageinfo 嘗試偵測作業系統版本）：

```bash
volatility -f memdump.raw windows.info
```

這些指令都在離線分析練習用的記憶體快照檔上進行，不會擷取或分析他人電腦的記憶體。

### 3. 作業

取得一個公開練習用的記憶體快照檔（來自 CTF 平台），不要自己去 dump 他人電腦。

用 Volatility 的 `windows.info` 或類似指令嘗試偵測記憶體快照的作業系統版本，記錄結果。

用 `windows.pslist` 列出快照中的行程，觀察有哪些程式曾經執行，尋找名稱可疑的行程。

用 `windows.netstat` 列出網路連線，觀察有沒有連線到陌生 IP 的紀錄。

閱讀 Volatility 官方文件，了解其他常見插件（如可列出開機項目、提取檔案等），不實際攻擊任何系統。

前往 picoCTF 或其他 CTF 平台找一個記憶體鑑識入門題目，只下載附件快照檔，嘗試用 Volatility 列出行程與網路連線，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：記憶體鑑識分析 RAM 快照找出當時運行的程式與網路連線，磁碟鑑識分析硬碟上的檔案與殘留資料；Volatility 是常見記憶體鑑識工具，可列出行程、網路連線與系統資訊。

**提示二**：用 `volatility -f 快照檔 windows.info` 看系統資訊，`windows.pslist` 列行程，`windows.netstat` 列網路連線；這些都是離線分析工具，不會擷取他人記憶體。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. Volatility 3 常見插件包括 `windows.pslist`（列行程）、`windows.netstat`（列網路連線）、`windows.info`（系統資訊），可幫助找出可疑活動。
2. 記憶體斷電就會消失，所以記憶體鑑識需要快照檔；CTF 題目通常直接給快照檔，不需要現場 dump 記憶體。
3. 記憶體與磁碟鑑識只能用公開練習快照檔練習，不得擷取或分析他人電腦的記憶體與磁碟，也不得查詢真實個資。
</details>

### 5. 完成勾選框

- [ ] Lesson 52 記憶體與磁碟鑑識概念（Volatility 入門）已完成

---

[← 上一課：Lesson 51 Log 分析（找異常登入、時間線）](unit10-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 53 OSINT 基礎（公開資訊搜集、圖片定位概念） →](unit11-lesson1.html)
