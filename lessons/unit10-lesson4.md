---
layout: page
title: "Lesson 51：Log 分析（找異常登入、時間線）"
---

### 1. 概念講解

Log（記錄檔）是系統或應用程式執行時留下的紀錄，記錄了誰什麼時候做了什麼。Log 分析就是讀取這些紀錄，找出異常行為，例如不尋常的登入失敗、可疑的指令執行、或在奇怪時間點出現的活動。在 CTF 的 Forensics 題目裡，你常會拿到一個 log 檔案（例如 auth.log、Apache 存取 log、或自訂的活動紀錄），要從中找出攻擊者的痕跡或旗標線索。

Linux 常見的 log 檔位於 `/var/log` 目錄，例如 `/var/log/auth.log` 記錄登入與驗證紀錄，`/var/log/syslog` 記錄系統一般訊息。但這一課只教你用自己的練習 log 檔做分析，不會教你去翻閱他人電腦的私人 log 或查詢真實個資。所有練習 log 都由你自己建立，範圍限於本機與 CTF 公開練習題。

分析 log 時，常見的做法包括：
- 找登入失敗次數異常多的 IP（可能是暴力破解）。
- 找成功登入但時間或地點不尋常的紀錄。
- 把紀錄依時間排序，建立時間線（timeline），看攻擊者做了什麼、順序是怎麼。
- 用 `grep` 搜尋關鍵字（如 "Failed password"、"sudo"、"root"），用 `awk` 或 `cut` 取出 IP 與時間，用 `sort` 與 `uniq -c` 統計次數。

常見誤解以為 log 分析要看完每一行，其實大部分時候只需用 `grep` 與統計指令找出異常點，再重點看那些紀錄；另一個誤解以為 log 完全可信，其實攻擊者可能會刪除或修改 log，所以 log 分析也要留意有沒有紀錄被清除的痕跡。

跟 CTF 的關係：Forensics 題目常給一個 log 檔，旗標或線索藏在某些異常紀錄裡，你需要用 grep、awk、sort 等工具找出重點。這一課會讓你認得 log 分析的基本工具與思考方式。

### 2. 指令與工具

準備一個練習 log 檔（practice.log），內容是你自己編寫的模擬登入紀錄，不要用真實 IP 或真實個資：

```text
2026-01-01 08:00:00 sshd[1234]: Accepted password for admin from 10.0.0.1 port 22
2026-01-01 08:05:00 sshd[1235]: Failed password for root from 10.0.0.2 port 22
2026-01-01 08:05:01 sshd[1236]: Failed password for root from 10.0.0.2 port 22
2026-01-01 08:05:02 sshd[1237]: Failed password for root from 10.0.0.2 port 22
2026-01-01 09:00:00 sshd[1238]: Accepted password for admin from 10.0.0.5 port 22
```

將上述內容存成 `practice.log`。

用 `cat` 查看整個 log 檔內容：

```bash
cat practice.log
```

用 `grep` 搜尋登入失敗的紀錄：

```bash
grep "Failed password" practice.log
```

用 `grep` 搜尋成功登入的紀錄：

```bash
grep "Accepted password" practice.log
```

用 `awk` 取出來源 IP 欄位，再用 `sort` 與 `uniq -c` 統計每個 IP 出現的次數，找出失敗登入最多的 IP：

```bash
grep "Failed password" practice.log | awk '{print $NF}' | sort | uniq -c
```

這裡的 `$NF` 表示 awk 取出每一行的最後一欄（假設 IP 在最後）。

用 `sort` 將 log 依時間排序（若 log 時間格式一致，直接 sort 即可），建立時間線：

```bash
sort practice.log
```

用 `less` 分頁瀏覽較大的 log 檔，方便逐頁檢查：

```bash
less practice.log
```

按 `q` 離開 less。

這些練習都在自己的電腦上處理自己的練習 log 檔，不涉及任何他人系統或真實個資。

### 3. 作業

建立自己的 practice.log，包含幾筆成功登入與多筆來自同一 IP 的失敗登入，模擬暴力破解情境（資料皆由你編寫，不涉及真實系統）。

用 `grep "Failed password"` 找出所有失敗登入紀錄，記錄來源 IP。

用 `awk` 與 `sort | uniq -c` 統計每個失敗登入 IP 的次數，找出出現次數最多的可疑 IP。

用 `grep "Accepted password"` 找出成功登入紀錄，觀察有沒有在奇怪時間或來自陌生 IP 的登入。

用 `sort practice.log` 依時間排序，建立簡單時間線，理解事件發生的順序。

前往 picoCTF 找一個 Forensics Log 分析入門題目，只下載附件 log 檔，嘗試用 grep 與統計指令找異常紀錄，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：Log 分析是讀取紀錄找異常，常見做法是用 `grep` 搜尋關鍵字（如失敗登入），用 `awk` 與 `sort | uniq -c` 統計 IP 次數，再用 `sort` 建立時間線看事件順序。

**提示二**：用 `grep "Failed password" 練習.log` 找失敗登入，`awk '{print $NF}' | sort | uniq -c` 統計 IP，`sort 練習.log` 依時間排序；這些都是觀察工具，不會查詢他人真實個資。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. 常見 log 檔位於 `/var/log`，例如 `auth.log` 記錄登入驗證；本課只建立自己的練習 log，不翻閱他人系統 log。
2. `grep "Failed password"` 會把包含該關鍵字的行印出來，快速定位失敗登入紀錄，不用逐行閱讀。
3. `sort | uniq -c` 會先將資料排序，再把相同連續行合併並計數，能快速找出出現次數最多的來源 IP，發現可能的暴力破解。
</details>

### 5. 完成勾選框

- [ ] Lesson 51 Log 分析（找異常登入、時間線）已完成

---

[← 上一課：Lesson 50 封包分析（Wireshark、tshark、追蹤串流）](unit10-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 52 記憶體與磁碟鑑識概念（Volatility 入門） →](unit10-lesson5.html)
