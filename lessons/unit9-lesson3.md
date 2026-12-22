---
layout: page
title: "Lesson 45：Hash 與密碼爆破（MD5/SHA、john、hashcat 概念）"
---

### 1. 概念講解

雜湊（Hash）是一種單向函數，把任意長度的資料轉換成固定長度的摘要（比如 MD5 產出 32 個十六進位字元，SHA256 產出 64 個）。單向代表你可以從訊息算出雜湊值，但從雜湊值算不回原始訊息。同樣的輸入一定會產出同樣的雜湊，輸入哪怕只差一個字元，輸出也會完全不同。這使得雜湊常用來驗證檔案是否被竄改，或把密碼雜湊後儲存，伺服器不需要知道你的真實密碼。

但在 CTF 與資安裡，攻擊者常拿「雜湊值」來做密碼爆破：準備一張常見密碼清單，把每個候選密碼雜湊後與目標雜湊比對，如果相同，就代表候選密碼就是原始密碼。這就是「字典攻擊」。MD5 與 SHA1 較舊且運算快，特別容易被爆破；現代建議使用較慢且加鹽（salt）的雜湊（如 bcrypt、argon2）來儲存密碼，增加攻擊成本。

John the Ripper 與 hashcat 是兩套常見的密碼破解工具。John 適合較傳統的字典攻擊與規則變體，hashcat 則能利用顯示卡大量平行運算，速度更快。這兩套工具都只能在合法授權的範圍使用，例如你自己的練習檔或 CTF 題目，不能拿去破解他人真實帳號密碼。

常見誤解以為雜湊就是加密，其實雜湊沒有金鑰、也不能還原，只能透過比對猜測；另一個誤解以為 MD5 不安全就不能碰，其實 MD5 仍適合用來做檔案完整性檢查（只是不適合用來儲存密碼）。這一課只教用自己的練習檔產生雜湊、做本機字典爆破練習，不會教去攻擊任何真實系統。

跟 CTF 的關係：Crypto 題目常給一個 MD5、SHA1 或 SHA256 的雜湊值，要求你找出原始輸入；或給一個雜湊過的密碼檔案，要你用字典攻擊找出密碼。這一課會讓你認得雜湊的長格式與爆破的基本流程。

### 2. 指令與工具

準備一個練習文字檔（practice.txt），內容是你自己編寫的訊息，不要用真實個資或真實密碼：

```text
practice123
```

用 `md5sum` 計算這個檔案的 MD5 雜湊值：

```bash
md5sum practice.txt
```

用 `sha256sum` 計算 SHA256 雜湊值，觀察輸出長度比 MD5 長：

```bash
sha256sum practice.txt
```

用 `echo` 配合 `md5sum` 直接計算一段字串的雜湊（不需要建檔）：

```bash
echo -n "practice123" | md5sum
```

安裝 John the Ripper（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S john
```

建立一個簡單的雜湊練習檔（hashes.txt），把你自己算出的 MD5 雜湊寫進去，用來當作練習目標：

```text
practice:$1$...請依實際 md5sum 結果填入...
```

實際操作時請將上述範例替換成你自己用 `echo -n "practice123" | md5sum` 得到的雜湊值，格式為 `使用者:雜湊值`。

用 John 對 hashes.txt 做字典攻擊（wordlist），你需自備一個小的練習字典檔（wordlist.txt），裡面放幾個常見候選密碼，例如 `practice123`：

```bash
john --wordlist=wordlist.txt hashes.txt
```

查看 John 已破解的結果：

```bash
john --show hashes.txt
```

安裝 hashcat（若要用顯示卡加速，需額外驅動設定，這裡僅示範指令觀念）：

```bash
sudo pacman -S hashcat
```

hashcat 的基本語法範例（不實際攻擊任何真實系統，僅示範）：

```bash
hashcat -m 0 -a 0 hashes.txt wordlist.txt
```

這些練習都在自己的電腦上處理自己的練習檔，不涉及任何真實帳號或他人資訊。

### 3. 作業

建立自己的 practice.txt，用 `md5sum` 與 `sha256sum` 分別計算雜湊值，記錄輸出，觀察兩者長度差異。

用 `echo -n` 與 `md5sum` 計算幾個不同候選密碼的雜湊，建立一個自己的小字典檔（wordlist.txt）。

把某個候選密碼的 MD5 雜湊寫進 hashes.txt，用 John 的 `--wordlist` 做本機字典攻擊，確認能找出該密碼。

修改 practice.txt 裡的內容（哪怕只改一個字元），再算一次 MD5，觀察雜湊值完全不同，理解雜湊對輸入極度敏感。

前往 picoCTF 找一個標記為「Hash」或「Password cracking」的入門 Cryptography 題目，只閱讀描述，嘗試用 md5sum 計算與比對，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：雜湊是單向函數，MD5/SHA256 都能把訊息變成固定長度的雜湊值，但不能反推回原訊息；密碼爆破是把候選密碼雜湊後與目標比對，找到相同者即為原始密碼。

**提示二**：用 `md5sum`、`sha256sum` 計算檔案或字串雜湊；用 John 的 `john --wordlist=字典檔 雜湊檔` 做字典攻擊，`john --show` 查看結果；hashcat 語法類似 `-m 0 -a 0` 代表 MD5 字典攻擊。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. MD5 產出 32 個十六進位字元，SHA256 產出 64 個，輸出長度固定；輸入改一個字元，雜湊會完全不同，這叫雪崩效應。
2. 雜湊沒有金鑰、不能還原，屬單向函數；加密有金鑰、可以解密，屬雙向函數。
3. John the Ripper 與 hashcat 僅能在合法授權範圍使用（如自己的練習檔、CTF 題目），不得用於破解他人真實帳號或密碼。
</details>

### 5. 完成勾選框

- [ ] Lesson 45 Hash 與密碼爆破（MD5/SHA、john、hashcat 概念）已完成

---

[← 上一課：Lesson 44 古典密碼與 XOR（Caesar、Vigenère、單字節 XOR 爆破）](unit9-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 46 RSA 基礎（質數、模運算、小 e 攻擊概念） →](unit9-lesson4.html)
