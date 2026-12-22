---
layout: page
title: "Lesson 43：編碼不是加密（Base64、hex、ROT13）"
---

### 1. 概念講解

這一課要講一個初學者最常搞混的觀念：「編碼（encoding）不是加密（encryption）」。編碼只是把資料換一種表示方式，像是把中文寫成電碼、或把圖片轉成 Base64 文字，目的是讓資料能在不同系統之間傳輸或顯示，沒有任何秘密性，誰都知道編碼規則就可以還原。加密則是用金鑰把資料鎖起來，沒有金鑰的人就看不懂內容，目的是保護機密。

最常見的三種編碼是 Base64、十六進位（hex）與 ROT13。Base64 會把二進位資料轉成 64 個可列印字元（A-Z、a-z、0-9、+、/），常見於電子郵件附件或網路上傳圖片，你看網頁網址後面有一長串像是亂碼的字串，很可能就是 Base64。Hex 則是把每個位元組轉成兩個十六進位數字（00-ff），常見於記憶體傾印、顏色碼或密碼雜湊顯示。ROT13 是把英文字母往後移 13 個位置，A 變 N、B 變 O，再移一次就回到原本，常見於論壇藏劇情透氣，算是最弱的「編碼」玩笑。

這些編碼都沒有金鑰，沒有秘密，只要你知道規則就可以解碼。在 CTF 裡，你經常會看到一串像亂碼的字串，題目可能只是把 flag 用 Base64 或 hex 編碼過，你用解碼工具還原就能看到 flag。所以看到可疑字串時，第一反應應該是嘗試解碼，而不是以為它是無法破解的加密。

常見誤解是以為看到亂碼就是加密，其實很多只是編碼，直接解碼就能還原；另一個誤解是以為 Base64 比 hex 安全，兩者都是沒有金鑰的編碼，安全性一樣低。這一課只教自己產生練習檔並編碼/解碼，不會教去解碼他人真實通訊或個資。

跟 CTF 的關係：Misc 與 Crypto 入門題經常會給一段 Base64、hex 或 ROT13 編碼的字串，要求你解出旗標，這就是考你是否分得清編碼與加密，並會用工具解碼。

### 2. 指令與工具

準備一個練習文字檔（secret.txt），裡面是你自己編寫的訊息，不用真實個資或旗標：

```text
Hello CTF, this is a practice message for encoding.
```

用 `base64` 編碼這個文字檔，產出 base64.txt：

```bash
base64 secret.txt > base64.txt
```

用 `cat` 查看編碼後的內容，觀察變成什麼樣子：

```bash
cat base64.txt
```

用 `base64 -d` 解碼回來，確認能還原原始訊息：

```bash
base64 -d base64.txt
```

用 `xxd` 把文字檔轉成十六進位傾印（hex），產出 hex.txt：

```bash
xxd -p secret.txt > hex.txt
```

```bash
cat hex.txt
```

用 `xxd -r -p` 將十六進位轉回原始文字，確認能還原：

```bash
xxd -r -p hex.txt
```

安裝 rot13 工具（若系統沒內建，可用 Python 一行指令替代）：

```bash
python3 -c "import codecs; print(codecs.encode(open('secret.txt').read(), 'rot_13'))" > rot13.txt
```

```bash
cat rot13.txt
```

用同樣的 Python 指令把 rot13.txt 解回來（ROT13 編碼與解碼是同一個操作）：

```bash
python3 -c "import codecs; print(codecs.encode(open('rot13.txt').read(), 'rot_13'))"
```

這些練習都在自己的電腦上處理自己的練習檔，不涉及任何真實系統或他人資訊。

### 3. 作業

建立自己的練習文字檔，用 `base64`、`xxd -p` 與 Python rot13 分別編碼，觀察三種輸出的樣式差異。

分別用 `base64 -d`、`xxd -r -p` 與 Python rot13 將編碼結果還原，確認都能回到原始訊息，理解編碼是可逆且沒有金鑰的。

嘗試把一段已知的英文句子做 Base64 編碼，再把編碼結果給同學或自己隔天解碼，驗證沒有金鑰也能還原。

前往 picoCTF 找一個標記為「Cryptography」且難度為「Very Easy」的編碼類題目，只閱讀描述，嘗試用 base64 或 xxd 解碼練習，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：編碼只是換表示方式，Base64、hex、ROT13 都沒有金鑰，知道規則就能解回來；看到像亂碼的字串時，先嘗試用 base64、xxd、rot13 解碼。

**提示二**：用 `base64 -d` 解碼 Base64，用 `xxd -r -p` 將十六進位轉回文字，用 Python `codecs.encode(text, 'rot_13')` 做 ROT13（編碼與解碼指令相同）。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. Base64 輸出通常出現 A-Z、a-z、0-9、+、/ 並常以 = 結尾；hex 輸出只有 0-9 與 a-f，每兩個字元代表一個位元組；ROT13 輸出仍是可讀英文但字母被移位。
2. 編碼沒有金鑰，目的是讓資料能傳輸或顯示，誰都能解；加密有金鑰，目的是保護機密，沒有金鑰很難還原。
3. Python 的 `codecs.encode(s, 'rot_13')` 對同一個字串執行兩次會回到原本，因為 ROT13 移位 13 再移 13 等於沒移。
</details>

### 5. 完成勾選框

- [ ] Lesson 43 編碼不是加密（Base64、hex、ROT13）已完成

---

[← 上一課：Lesson 42 ROP 入門（gadget、ret2libc 概念）](unit8-lesson6.html) | [回課程目錄](../index.html) | [下一課：Lesson 44 古典密碼與 XOR（Caesar、Vigenère、單字節 XOR 爆破） →](unit9-lesson2.html)
