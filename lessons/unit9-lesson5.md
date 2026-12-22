---
layout: page
title: "Lesson 47：對稱加密與模式弱點（AES、ECB 洩漏、padding oracle 概念）"
---

### 1. 概念講解

對稱加密（symmetric encryption）是用同一把金鑰既加密又解密，最常見的就是 AES（Advanced Encryption Standard）。AES 會把資料切成一個個區塊（block），每個區塊 16 個位元組，用同一把金鑰處理。但同一塊明文用同一把金鑰加密一定會得到同樣的密文，這就帶來模式（mode）的問題：怎麼把多個區塊串起來加密，避免重複內容在密文裡看得出來。

ECB（Electronic Codebook，電子代碼本）是最簡單的模式，每個區塊獨立加密，沒有跟前面區塊的關聯。這樣的問題是，相同的明文區塊會產生相同的密文區塊，攻擊者可以從密文圖樣推測內容。經典例子是把一張圖片用 AES-ECB 加密，圖片的輪廓在密文圖裡仍可隱約看出來，因為背景色區塊重複。所以 ECB 不適合用來加密有結構的資料。

較好的模式如 CBC（Cipher Block Chaining）會讓每個區塊加密時參考前一個區塊的密文，即使相同明文也會產出不同密文，避免圖樣洩漏。但 CBC 引入了「padding」（填補）的概念：如果最後一個區塊不足 16 個位元組，會補上填補資料。解密時如果檢查填補是否正確，攻擊者可能透過觀察伺服器回應（例如是否回報「填補錯誤」）來逐位推斷明文，這就是「padding oracle」攻擊的概念，屬較進階主題。

這一課只講 AES、ECB 洩漏與 padding oracle 的概念，不會教去攻擊任何真實系統。練習用自己的練習檔與金鑰，用 Python 與 `cryptography` 套件或 `openssl` 做 AES 加解密，觀察 ECB 與 CBC 的差異，全部在本機進行。跟 CTF 的關係：Crypto 題目常出現 AES-ECB 加密的旗標，或給你一個加密 oracle 讓你利用 padding oracle 逐字節解密，理解這些概念能幫你辨認題型。

常見誤解以為 AES 本身很安全就沒問題，其實模式選錯（如 ECB）仍會洩漏資訊；另一個誤解以為對稱加密需要公鑰私鑰，其實對稱加密只用同一把金鑰，雙方必須事先共享。

### 2. 指令與工具

安裝 Python cryptography 套件（Arch Linux 為例）：

```bash
pip3 install cryptography
```

準備一個練習訊息檔（aes_msg.txt），內容是你自己編寫的訊息，不要用真實個資：

```text
This is a practice message for AES encryption demo.
```

用 openssl 與 AES-128-ECB 加密這個檔案，產出 ecb.enc（需自行選一組 16 位元組金鑰，此處以 16 個 'A' 為示範，僅供練習，不要當真實金鑰）：

```bash
openssl enc -aes-128-ecb -e -in aes_msg.txt -out ecb.enc -K 41414141414141414141414141414141 -nosalt
```

用 `xxd` 觀察 ecb.enc 的十六進位內容，注意重複區塊：

```bash
xxd ecb.enc
```

用 openssl 與 AES-128-CBC 加密同一個檔案，產出 cbc.enc（需自行提供初始向量 iv，此處以 16 個 '0' 為示範，僅供練習）：

```bash
openssl enc -aes-128-cbc -e -in aes_msg.txt -out cbc.enc -K 41414141414141414141414141414141 -iv 30303030303030303030303030303030 -nosalt
```

```bash
xxd cbc.enc
```

比較 ecb.enc 與 cbc.enc，觀察 ECB 在明文有重複區塊時密文是否重複，CBC 則不會。

用 Python 與 cryptography 套件做 AES-ECB 加解密練習（aes_demo.py）：

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import padding

key = b'A' * 16  # 16 位元組金鑰，僅供練習，不要當真實金鑰
plaintext = b'Hello CTF practice'

# ECB 加密
cipher = Cipher(algorithms.AES(key), modes.ECB())
encryptor = cipher.encryptor()
ct = encryptor.update(plaintext) + encryptor.finalize()
print('ECB ciphertext:', ct.hex())

# ECB 解密
decryptor = Cipher(algorithms.AES(key), modes.ECB()).decryptor()
pt = decryptor.update(ct) + decryptor.finalize()
print('ECB plaintext:', pt.decode())
```

存為 `aes_demo.py` 並執行：

```bash
python3 aes_demo.py
```

這些練習都在自己的電腦上處理自己的練習檔與金鑰，不涉及任何真實系統或他人資訊。

### 3. 作業

建立自己的 aes_msg.txt，用 openssl 分別用 AES-ECB 與 AES-CBC 加密，用 xxd 比較兩者輸出，觀察 ECB 是否出現重複區塊。

執行 `aes_demo.py`，觀察 AES-ECB 加解密能正確還原明文，理解對稱加密同一把金鑰即可加解密。

用 Python 修改 aes_msg.txt 裡的內容，使其包含重複區塊（例如重複同一段文字），再用 ECB 加密，觀察密文中是否有相同區塊出現，體驗 ECB 洩漏圖樣。

閱讀本課關於 padding oracle 的概念說明，理解解密時檢查填補正確性可能被利用，不實際攻擊任何系統。

前往 picoCTF 找一個標記為「AES」或「symmetric encryption」的入門 Cryptography 題目，只閱讀描述，觀察加密方式，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：AES 是對稱加密，同一把金鑰加解密；ECB 模式每個區塊獨立加密，相同明文會產相同密文，會洩漏圖樣；CBC 模式區塊間相關，避免此問題；padding oracle 是解密檢查填補時可能漏訊息的概念。

**提示二**：用 `openssl enc -aes-128-ecb` 與 `-aes-128-cbc` 做加密，用 `xxd` 觀察十六進位；Python `cryptography` 套件可程式化做 AES 加解密；ECB 洩漏可藉由觀察重複密文區塊發現。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. ECB 的問題是同一塊明文用同一金鑰一定會得到同樣密文，攻擊者能從重複的密文區塊推測原始內容結構，不適合加密有重複的資料。
2. CBC 讓每個區塊加密時參考前一個區塊密文，相同明文在不同位置會產出不同密文，避免 ECB 的圖樣洩漏。
3. Padding oracle 攻擊利用伺服器對「填補正確與否」的不同回應，逐位推斷明文，屬較進階主題，入門只要知道此概念即可。
</details>

### 5. 完成勾選框

- [ ] Lesson 47 對稱加密與模式弱點（AES、ECB 洩漏、padding oracle 概念）已完成

---

[← 上一課：Lesson 46 RSA 基礎（質數、模運算、小 e 攻擊概念）](unit9-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 48 檔案鑑識入門（file、strings、exiftool、binwalk） →](unit10-lesson1.html)
