---
layout: page
title: "Lesson 46：RSA 基礎（質數、模運算、小 e 攻擊概念）"
---

### 1. 概念講解

RSA 是最常見的非對稱加密（public-key cryptography），用一組公鑰（public key）加密，另一組私鑰（private key）解密，兩把鑰匙不同。公鑰可以公開給任何人，用來加密訊息或驗證簽名；私鑰必須自己保管，用來解密或簽名。RSA 的安全性建立在「分解大質數乘積很難」這個數學難題上：公鑰包含一個很大的數 N，N 是兩個大質數 p 與 q 相乘得到的，攻擊者若想算出私鑰，就得先把 N 分解回 p 與 q，當 N 足夠大時這在目前電腦上幾乎不可能。

RSA 的運算離不開模運算（modular arithmetic），也就是「取餘數」的運算，記作 a mod m。例如 17 mod 5 = 2，因為 17 除以 5 餘 2。RSA 的公鑰由 (N, e) 組成，N 是模數，e 是公開指數；私鑰由 (N, d) 組成，d 是私密指數。加密時用 c = m^e mod N，解密時用 m = c^d mod N，m 是明文數字，c 是密文數字。看起來有指數運算，但透過模運算與快速冪運算，電腦可以高效計算。

這一課只講 RSA 基礎概念與「小 e 攻擊」的概念，不會教你去破解任何真實系統的 RSA 金鑰。小 e 攻擊是指當公開指數 e 很小（例如 e = 3），且同一個明文用多組不同的公鑰加密發給多個收件人時，攻擊者透過「中國餘數定理」（CRT）把幾個密文組合，就有機會在不需要私鑰的情況下還原明文。這是一個經典的 CTF Crypto 攻擊向量，但條件很苛刻，入門只要知道「小 e 加上特定情境可能不安全」即可。

常見誤解以為 RSA 公鑰可以直接解密，其實公鑰只能加密，私鑰才能解密；另一個誤解以為質數很容易找，其實 RSA 用的質數非常大，分解 N 是難題。練習用小質數自己算一輪 RSA，理解公鑰與私鑰的關係，全部在本機進行，不涉及真實金鑰。

跟 CTF 的關係：Crypto 題目常出 RSA，給你 N、e、密文 c，有時會給 p、q 或讓你利用小 e 漏洞，你需要用 Python 與模運算來解密或攻擊。這一課會讓你認得 RSA 公鑰的組成與基本運算。

### 2. 指令與工具

安裝 Python3（內建即可，Arch Linux 預設有）：

```bash
python3 --version
```

準備一個小質數 RSA 練習腳本（rsa_demo.py），使用很小的質數 p=61、q=53，只為了讓你用一般電腦就能手算或 Python 算出公鑰與私鑰，理解運算過程，不要拿去當真實加密用：

```python
p = 61
q = 53
n = p * q
phi = (p - 1) * (q - 1)
e = 17  # 公開指數，與 phi 互質

# 計算 d，使得 e*d mod phi = 1
d = pow(e, -1, phi)

print('N =', n)
print('public key = (N, e) =', (n, e))
print('private key = (N, d) =', (n, d))

# 加密：c = m^e mod N
m = 65  # 明文數字，例如 'A' 的 ASCII
c = pow(m, e, n)
print('ciphertext =', c)

# 解密：m = c^d mod N
m2 = pow(c, d, n)
print('decrypted =', m2)
```

存為 `rsa_demo.py` 並執行：

```bash
python3 rsa_demo.py
```

用 Python 計算模運算餘數，理解 mod 的意思：

```bash
python3 -c "print(17 % 5, 100 % 7)"
```

用 Python 的 `pow` 三引數做快速模冪運算，這就是 RSA 加解密的核心：

```bash
python3 -c "print(pow(65, 17, 3233))"
```

這些練習都在自己的電腦上用小質數做示範，不涉及任何真實 RSA 金鑰或真實系統。

### 3. 作業

執行 `rsa_demo.py`，觀察公鑰 (N, e) 與私鑰 (N, d) 的數值，確認加密後再解密能回到原始明文 65。

修改腳本中的明文 m（例如改成 72，即 'H'），再執行，觀察加解密是否仍正確。

用小質數自己算一組 RSA：選 p=11、q=13，算出 N、phi、選一個與 phi 互質的 e，再用 Python `pow(e, -1, phi)` 算出 d，記錄所有數值。

用 Python `pow(m, e, n)` 與 `pow(c, d, n)` 驗證加解密，理解模運算與指數運算在 RSA 中的角色。

閱讀關於「小 e 攻擊」的概念說明（本課第 1 段），理解當 e=3 且同一明文被多組公鑰加密時可能發生的風險，不實際攻擊任何系統。

前往 picoCTF 找一個標記為「RSA」的入門 Cryptography 題目，只閱讀描述，觀察題目給的 N、e、密文，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：RSA 是非對稱加密，公鑰 (N, e) 加密、私鑰 (N, d) 解密，N 是兩個大質數的乘積，安全性來自分解 N 很困難；模運算 mod 是取餘數，RSA 加密是 c = m^e mod N，解密是 m = c^d mod N。

**提示二**：用 Python `pow(e, -1, phi)` 可求模反義元 d；`pow(m, e, n)` 做快速模冪運算即為 RSA 加解密；小 e 攻擊概念是 e 過小且同一明文被多組公鑰加密時，可能透過中國餘數定理還原明文。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. RSA 公鑰可公開用來加密或驗證簽名，私鑰必須保密用來解密或簽名，兩者不同，不能互換。
2. 模運算 a mod m 就是 a 除以 m 的餘數，RSA 的加解密都在模 N 意義下進行，避免數字過大。
3. 小 e 攻擊要求公開指數 e 很小（如 3）且同一明文被多組不同公鑰加密，不是每個 RSA 題目都適用，入門只要知道此概念即可。
</details>

### 5. 完成勾選框

- [ ] Lesson 46 RSA 基礎（質數、模運算、小 e 攻擊概念）已完成

---

[← 上一課：Lesson 45 Hash 與密碼爆破（MD5/SHA、john、hashcat 概念）](unit9-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 47 對稱加密與模式弱點（AES、ECB 洩漏、padding oracle 概念） →](unit9-lesson5.html)
