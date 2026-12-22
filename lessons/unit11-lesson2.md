---
layout: page
title: "Lesson 54：資料格式雜題（QR code、JSON、條碼、音訊頻譜）"
---

### 1. 概念講解

Misc 類題目常出現各種奇怪的資料格式，不一定是傳統的密碼或程式漏洞，而是考你能否辨認格式並用正確工具讀出內容。常見的包括 QR code、JSON、條碼（barcode）與音訊頻譜（spectrogram）。

QR code（二維條碼）是方形的黑白圖案，裡面可以編碼網址、文字或其他資料。用手機或電腦上的 QR code 掃描工具，就能讀出裡面的內容，有時 flag 就直接藏在 QR code 裡。JSON（JavaScript Object Notation）是一種常見的資料交換格式，用鍵值對（key-value）儲存資料，例如 `{"flag": "abc123"}`。CTF 題目常把 flag 藏在 JSON 的某個欄位裡，你只需要用文字編輯器或 Python 的 json 模組讀出來即可。

條碼（barcode）是超市商品常見的線條條碼，裡面編碼的是數字或簡短資訊，用條碼掃描工具或圖片辨識工具就能讀出。音訊頻譜則是把音訊檔轉成圖形，橫軸是時間、縱軸是頻率，顏色深淺代表聲音強度。有些 CTF 題目會把旗標用聲音頻率「畫」在頻譜裡，你需要用音頻分析軟體（如 Audacity）把頻譜顯示出來，才能看到藏在音訊裡的文字或圖案。

這一課只教用自己的練習檔做資料格式辨認與讀取，不會教去掃描他人真實商品條碼或查詢私人資料。所有練習檔都由你自己建立，範圍限於本機與 CTF 公開練習題。常見誤解以為這些格式都需要專業設備，其實很多只需要免費的線上工具或開源軟體就能讀出；另一個誤解以為音訊頻譜一定要聽得到，其實頻譜是看圖形，不需要聽覺。

跟 CTF 的關係：Misc 雜題經常出現 QR code、JSON、條碼或音訊頻譜，旗標藏在格式內部，你需要辨認格式並用對應工具讀出內容。這一課會讓你認得這些常見格式與基本讀取方法。

### 2. 指令與工具

安裝常用資料格式工具（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S zbar jq python3
```

zbar 用來讀取 QR code 與條碼（命令列工具 zbarimg），jq 用來處理 JSON，python3 內建 json 模組。

準備一個 JSON 練習檔（data.json），內容是你自己編寫的鍵值對，不要放真實個資：

```json
{
  "name": "practice",
  "message": "This is a JSON practice file.",
  "code": "CTF-PRACTICE-001"
}
```

用 `jq` 讀取 JSON 檔案，將內容格式化顯示：

```bash
jq . data.json
```

用 `jq` 只取出某個欄位（例如 code）：

```bash
jq -r '.code' data.json
```

用 Python 讀取 JSON 並印出指定欄位（json_parse.py）：

```python
import json
with open('data.json') as f:
    data = json.load(f)
print(data['code'])
```

存為 `json_parse.py` 並執行：

```bash
python3 json_parse.py
```

準備一個 QR code 練習圖片（qrcode.png），你可以用線上 QR code 產生器（僅用於編碼你自己的練習文字，不編碼他人資訊）或本機工具產生，內容可以是 "CTF PRACTICE QR"：

```bash
# 若有 qrencode 可用，產出練習 QR code
qrencode -o qrcode.png "CTF PRACTICE QR"
```

用 zbarimg 讀取 QR code 圖片，印出裡面編碼的文字：

```bash
zbarimg qrcode.png
```

準備一個條碼練習圖片（barcode.png），同樣用本機工具或線上產生器產生，編碼數字 "12345678"：

```bash
# 若有 barcode 產生工具可用，此處僅示範概念，實際請依可用工具產生練習條碼圖片
```

用 zbarimg 讀取條碼圖片：

```bash
zbarimg barcode.png
```

這些練習都在自己的電腦上處理自己的練習檔，不涉及掃描他人真實商品條碼或查詢私人資料。

### 3. 作業

建立自己的 data.json，包含幾個鍵值對（如 name、message、code），用 `jq .` 格式化顯示，再用 `jq -r '.code'` 取出指定欄位。

執行 `json_parse.py`，用 Python 讀取 JSON 並印出指定欄位，理解程式如何處理 JSON 格式。

產生一個包含你自己練習文字的 QR code 圖片，用 `zbarimg` 讀取，確認還原出原始文字。

產生一個簡單條碼圖片，用 `zbarimg` 讀取，確認能讀出編碼的數字。

閱讀本課關於音訊頻譜的概念說明，理解用頻譜軟體將音訊轉成圖形即可看到可能藏在其中的文字或圖案，不需要聽覺，也不實際處理他人音訊。

前往 picoCTF 找一個 Misc 資料格式雜題（QR code、JSON、條碼、音訊頻譜），只下載附件，嘗試用對應工具讀取內容，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：Misc 資料格式雜題常見 QR code、JSON、條碼與音訊頻譜，旗標常藏在格式內部；用 zbarimg 讀 QR code 與條碼，用 jq 或 Python json 模組讀 JSON，用頻譜軟體（如 Audacity）將音訊轉成圖形觀察。

**提示二**：用 `jq . data.json` 格式化 JSON，`jq -r '.欄位'` 取欄位，`zbarimg 圖片.png` 讀取 QR code/條碼，這些都是觀察工具，不會掃描他人真實商品條碼。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. JSON 用鍵值對儲存資料，Python 的 `json.load()` 可將 JSON 檔讀成字典，再用 `data['欄位']` 取值；jq 則是命令列處理 JSON 的工具，適合快速查看與篩選。
2. zbarimg 會掃描圖片中的 QR code 或條碼，印出編碼的文字或數字，不需要專業掃描設備。
3. 音訊頻譜是將音訊以時間與頻率繪成圖形，旗標可能以頻率圖案「畫」在音訊裡，透過頻譜軟體可視化即可觀察，不需要靠聽覺。
</details>

### 5. 完成勾選框

- [ ] Lesson 54 資料格式雜題（QR code、JSON、條碼、音訊頻譜）已完成

---

[← 上一課：Lesson 53 OSINT 基礎（公開資訊搜集、圖片定位概念）](unit11-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 55 Python 腳本解雜題（自動化處理、連線互動） →](unit11-lesson3.html)
