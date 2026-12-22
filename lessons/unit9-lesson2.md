---
layout: page
title: "Lesson 44：古典密碼與 XOR（Caesar、Vigenère、單字節 XOR 爆破）"
---

### 1. 概念講解

上一課學過編碼沒有金鑰，這一課開始講真正的「加密」，使用金鑰把資料鎖起來。最古典的加密包括凱撒密碼（Caesar cipher）與 Vigenère 密碼，都是把字母換個位置或換成別的字母，沒有金鑰很難讀出內容。凱撒密碼是把所有字母往後移固定幾個位置，例如移 3 位，A 變 D、B 變 E；金鑰就是移動的位置數。Vigenère 密碼比較進階，用一個關鍵字重複排列，每個字母移的位置不同，比凱撒密碼難破解一些，但仍屬古典弱密碼。

XOR（異或運算）是電腦裡最基本的加密運算之一，兩個位元相同結果為 0，不同結果為 1。單字節 XOR 加密是用同一個位元組當金鑰，跟訊息的每個位元組都做 XOR，得到密文。XOR 有一個特別特性：用同樣的金鑰對密文再做一次 XOR，就會回到原始訊息。這使得 XOR 既能加密也能解密，而且如果知道原始訊息長的一部分（例如常見英文開頭 "The"），就可以反推金鑰，這叫做「已知明文攻擊」的簡單版本。

單字節 XOR 爆破的意思是：因為金鑰只有 256 種可能（0-255），我們可以把全部 256 個金鑰都試一次，看哪個解出來的結果像是可讀的英文或有意義的訊息，就找到了金鑰。這在 CTF 裡很常見，題目給一段 hex 編碼的密文，你用工具把 256 個金鑰全試過，找出像旗標的結果。

常見誤解是以為古典密碼與 XOR 很安全，其實它們在現代電腦面前非常脆弱，幾秒鐘就能爆破；另一個誤解是以為 XOR 需要複雜數學，其實只要知道「相同金鑰 XOR 兩次還原」就夠入門了。這一課只教用自己的練習檔做加解密與爆破，不會教去破解他人真實通訊。

跟 CTF 的關係：Crypto 入門題常出現凱撒、Vigenère 或單字節 XOR 加密的旗標，題目會給密文，你要嘗試不同金鑰或全面爆破，解出旗標。這一課會讓你認得這些古典密碼的長相與解法。

### 2. 指令與工具

安裝常用工具（Arch Linux 為例）：

```bash
sudo pacman -S python3
```

準備一個練習訊息檔（message.txt），內容是你自己寫的英文訊息，不要用真實個資：

```text
Hello CTF learner, this is a secret practice message.
```

用 Python 實作凱撒密碼加密（移 3 位），產出 caesar_enc.txt：

```python
text = open('message.txt').read()
result = ''
for ch in text:
    if 'a' <= ch <= 'z':
        result += chr((ord(ch) - ord('a') + 3) % 26 + ord('a'))
    elif 'A' <= ch <= 'Z':
        result += chr((ord(ch) - ord('A') + 3) % 26 + ord('A'))
    else:
        result += ch
open('caesar_enc.txt','w').write(result)
```

將上述程式存為 `caesar_enc.py` 後執行：

```bash
python3 caesar_enc.py
```

```bash
cat caesar_enc.txt
```

用 Python 實作凱撒密碼解密（移 -3 位），還原回 message_dec.txt：

```python
text = open('caesar_enc.txt').read()
result = ''
for ch in text:
    if 'a' <= ch <= 'z':
        result += chr((ord(ch) - ord('a') - 3) % 26 + ord('a'))
    elif 'A' <= ch <= 'Z':
        result += chr((ord(ch) - ord('A') - 3) % 26 + ord('A'))
    else:
        result += ch
open('message_dec.txt','w').write(result)
```

存為 `caesar_dec.py` 並執行，比較與原始 message.txt 是否相同：

```bash
python3 caesar_dec.py
```

```bash
diff message.txt message_dec.txt
```

準備單字節 XOR 練習，用 Python 把 message.txt 與金鑰 0x5A 做 XOR，產出 xor_enc.hex（十六進位密文）：

```python
data = open('message.txt','rb').read()
key = 0x5A
enc = bytes([b ^ key for b in data])
open('xor_enc.hex','w').write(enc.hex())
```

存為 `xor_enc.py` 並執行：

```bash
python3 xor_enc.py
```

```bash
cat xor_enc.hex
```

用 Python 單字節 XOR 爆破：試全部 256 個金鑰，印出結果包含 "CTF" 或常見字詞的候選，讓你找出正確金鑰：

```python
data = bytes.fromhex(open('xor_enc.hex').read())
for key in range(256):
    dec = bytes([b ^ key for b in data])
    if b'CTF' in dec or b'Hello' in dec:
        print('Key:', key, 'Result:', dec.decode(errors='replace'))
```

存為 `xor_brute.py` 並執行：

```bash
python3 xor_brute.py
```

這些練習都在自己的電腦上處理自己的練習檔，不涉及任何真實系統或他人通訊。

### 3. 作業

建立自己的 message.txt，用 Python 實作凱撒密碼加密與解密，驗證解密結果與原始檔完全相同。

建立單字節 XOR 加密腳本，用任意金鑰（例如 0x5A）加密 message.txt，產出十六進位密文。

寫單字節 XOR 爆破腳本，試全部 256 個金鑰，找出解出來包含你訊片段（如 "CTF" 或 "Hello"）的正確金鑰，驗證能還原原始訊息。

嘗試不同金鑰與不同訊息，體驗 XOR 金鑰空間只有 256，很容易被爆破。

前往 picoCTF 找一個古典密碼或 XOR 相關的入門 Cryptography 題目，只閱讀描述與觀察密文，嘗試用凱撒移位或 XOR 爆破練習，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：凱撒密碼只移固定位置，Vigenère 用關鍵字輪流移位，單字節 XOR 用同一個位元組對全部位元組做異或；XOR 用同樣金鑰做兩次會回到原本，金鑰只有 256 種，可全部試過找出像可讀文字的結果。

**提示二**：用 Python `ord` 與 `chr` 處理字母移位；用 `bytes([b ^ key for b in data])` 做 XOR；爆破時用 `for key in range(256)` 全部嘗試，並檢查結果是否包含常見英文片段。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. 凱撒密碼金鑰是移動位置數，只有 26 種可能（英文），很容易全部試過；Vigenère 用關鍵字，組合較多但仍屬弱密碼。
2. XOR 加密與解密是同一個運算，用同樣金鑰對密文再 XOR 一次就會回到原始訊息。
3. 單字節 XOR 爆破就是把 0~255 每個金鑰都試一次，看哪個解出來像有意義的文字（例如包含 "CTF"、"flag" 或常見英文單字），即為正確金鑰。
</details>

### 5. 完成勾選框

- [ ] Lesson 44 古典密碼與 XOR（Caesar、Vigenère、單字節 XOR 爆破）已完成

---

[← 上一課：Lesson 43 編碼不是加密（Base64、hex、ROT13）](unit9-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 45 Hash 與密碼爆破（MD5/SHA、john、hashcat 概念） →](unit9-lesson3.html)
