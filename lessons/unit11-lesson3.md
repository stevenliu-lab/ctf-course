---
layout: page
title: "Lesson 55：Python 腳本解雜題（自動化處理、連線互動）"
---

### 1. 概念講解

CTF 雜題有時候需要重複處理很多資料，或是要跟伺服器來回傳送多次，用手動方式太慢也容易錯。這時候寫一個 Python 腳本來自動化處理就非常有用。Python 語法簡單、內建模組豐富，特別適合高中生還沒學過系統原理的讀者，因為不需要懂記憶體或組合語言，就能用 Python 處理文字、網路與檔案。

自動化處理的常見情境包括：讀一個檔案、把每一行文字做某種轉換（例如 Base64 解碼、XOR）、把結果寫進另一個檔案。連線互動的常見情境則是：用 Python 連到 CTF 伺服器，傳送資料、收回應，再根據回應決定下一步要傳什麼，這就像跟伺服器對談。pwntools 的 `remote` 與 `socket` 模組都可以做到這一點，但這一課只介紹基本概念，不會教去攻擊任何真實系統。

Python 常用的內建模組包括：
- `socket`：建立網路連線，傳送與接收資料。
- `requests`：發送 HTTP 請求，適合跟 Web 伺服器互動（需額外安裝）。
- `base64`、`hashlib`：處理編碼與雜湊。
- `json`：處理 JSON 格式資料。
- `subprocess`：執行其他指令並擷取輸出。

常見誤解是以為寫解題腳本需要很強的程式能力，其實入門只要知道讀檔、寫檔、字串處理與簡單網路連線就夠解決很多 Misc 題；另一個誤解是以為 Python 連線互動可以連任何伺服器，其實只能連 CTF 題目伺服器或你自己的練習伺服器，不得連入他人真實系統。

這一課只教用自己的練習檔寫 Python 腳本做自動化處理與連線互動練習，範圍限於本機與 CTF 公開練習題，不會教去攻擊任何真實系統。

跟 CTF 的關係：Misc 與 Pwn 題目常需要寫腳本自動處理多輪資料，或跟伺服器互動多次才能拿到旗標，理解 Python 自動化與連線互動的基本模式能幫你解決這類題目。

### 2. 指令與工具

安裝 Python3 與 requests（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S python3 python-pip
pip3 install requests pwntools
```

準備一個練習文字檔（lines.txt），每一行是一個你自己編寫的英文單字，不要放真實個資：

```text
apple
banana
ctf
practice
```

用 Python 讀取 lines.txt，把每一行轉成大寫並寫入 upper.txt（auto_upper.py）：

```python
with open('lines.txt') as f:
    lines = [line.strip().upper() for line in f if line.strip()]
with open('upper.txt', 'w') as f:
    for line in lines:
        f.write(line + '\n')
print('Done, wrote', len(lines), 'lines to upper.txt')
```

存為 `auto_upper.py` 並執行：

```bash
python3 auto_upper.py
```

```bash
cat upper.txt
```

用 Python 與 `socket` 連到本機一個你自己開啟的簡單練習伺服器（這裡示範連線概念，不實際攻擊任何系統）。先準備一個簡單的本機 echo 伺服器腳本（echo_server.py），它會把收到的資料原樣傳回：

```python
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.bind(('127.0.0.1', 9999))
s.listen(1)
conn, addr = s.accept()
data = conn.recv(1024)
conn.sendall(data)
conn.close()
s.close()
```

在一個終端機執行 echo 伺服器：

```bash
python3 echo_server.py
```

在另一個終端機執行客戶端腳本（echo_client.py），連到本機 9999 埠、傳送資料、收回應：

```python
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.connect(('127.0.0.1', 9999))
s.sendall(b'Hello CTF practice')
data = s.recv(1024)
print('Received:', data.decode())
s.close()
```

存為 `echo_client.py` 並執行：

```bash
python3 echo_client.py
```

這些練習都在自己的電腦上處理自己的檔案與本機連線，不涉及連入他人真實系統。

### 3. 作業

建立自己的 lines.txt，用 Python 讀取每一行做轉換（例如大寫、反轉、Base64 編碼），寫入新檔案，確認自動化處理正確。

執行 `auto_upper.py`，觀察 upper.txt 的內容是否與預期相同。

在本機執行 echo_server.py，再用 echo_client.py 連線互動，傳送一段文字並收回原樣傳回的資料，理解 socket 連線的來回流程。

修改 echo_client.py 傳送不同內容，觀察伺服器回應是否隨之改變，體驗連線互動。

閱讀本課關於 Python 常用模組的說明，理解 `socket`、`requests`、`base64`、`json` 各自用途，不實際連入他人系統。

前往 picoCTF 找一個需要 Python 自動化或連線互動的 Misc 入門題目，只閱讀描述，嘗試用 Python 處理練習檔或連線，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：Python 腳本可自動化重複處理（讀檔、轉換、寫檔）與連線互動（socket 傳送與接收回應），適合解決需要多輪處理的 CTF 雜題，不需要懂系統原理也能上手。

**提示二**：用 `open()` 讀寫檔案，`socket` 建立網路連線並用 `sendall` 與 `recv` 收發資料，`json.load` 處理 JSON，`base64` 模組做編碼解碼；這些練習僅限本機與 CTF 題目伺服器，不連入他人系統。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. Python 讀檔可用 `with open('檔案') as f:`，逐行處理後用 `open('輸出檔','w')` 寫入，能自動化完成重複的文字轉換。
2. `socket.socket()` 建立連線，`connect(('127.0.0.1', 埠))` 連到本機練習伺服器，`sendall` 傳送資料，`recv` 接收回應，最後記得 `close()` 關閉連線。
3. Python 連線互動練習只能連本機或 CTF 題目伺服器，不得連入他人真實系統，範圍限於本機與 CTF 公開練習題。
</details>

### 5. 完成勾選框

- [ ] Lesson 55 Python 腳本解雜題（自動化處理、連線互動）已完成

---

[← 上一課：Lesson 54 資料格式雜題（QR code、JSON、條碼、音訊頻譜）](unit11-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 56 Jail 逃逸概念（Python jail、受限環境繞過） →](unit11-lesson4.html)
