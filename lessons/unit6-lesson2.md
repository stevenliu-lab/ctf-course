---
layout: page
title: "Lesson 28：Natas 26-28（反序列化）"
---


### 1. 概念講解

JWT（JSON Web Token）與 Session 是兩種常見的 Web 身分驗證機制。結論先行：Session 將登入狀態儲存在伺服器端，只給瀏覽器一組 Session ID；JWT 則把身分資訊直接簽章後塞進 Token，交給客戶端自行儲存，伺服器只需驗證簽章即可信任。

這就像飯店住房：Session 像是房間鑰匙卡，前台（伺服器）記住哪張卡對應哪個房客，你只需攜帶卡片進出；JWT 像是預先簽章的入園手環，門口工作人員只需檢查手環上的簽章是否正確，不用查詢後台就知道你可以進入哪些區域。

為什麼要這樣設計？Session 簡單，但伺服器要記憶所有使用者的登入狀態，使用者多了會佔用記憶與資料庫；JWT 將狀態移到客戶端，伺服器可以無狀態（stateless）擴展，適合微服務與多伺服器叢集。常見誤解以為 JWT 比 Session 安全，其實 JWT 一旦簽發就在有效期內較難撤銷，且 Token 若被竊取就等於身分被竊取；另一個誤解以為 JWT 裡的資料是加密的，實際上預設只是 Base64 編碼，任何人都能解碼看內容，只有簽章防止竄改。

在 CTF 中，JWT 與 Session 常出現在 Web 關卡：你可能需要偽造 JWT 的簽章演算法（例如將 RS256 改成 none、或用弱金鑰 brute force）、擴大 Token 權限（例如 role=admin），或從 Session 固定（Session Fixation）、Session 擷取中找漏洞。理解這兩者的差異，才知道該攻擊伺服器端儲存的 Session，還是攻擊客戶端持有的 JWT。

### 2. 指令範例（Arch Linux）

安裝 OpenSSL 與 jq：

```bash
sudo pacman -S openssl jq
```

安裝 OpenSSL 與 jq，分別用來產生簽章與解析 JSON。

將 JWT header 以 Base64Url 編碼：

```bash
printf '{"alg":"HS256","typ":"JWT"}' | base64 | tr -d '=' | tr '/+' '_-'
```

把 JWT header 以 Base64Url 編碼，查看簽章演算法與類型。

將 JWT payload 以 Base64Url 編碼：

```bash
printf '{"sub":"user","role":"guest","exp":9999999999}' | base64 | tr -d '=' | tr '/+' '_-'
```

把 JWT payload 以 Base64Url 編碼，檢查裡面的身分與權限欄位。

產生簽章金鑰：

```bash
openssl rand -base64 32
```

產生一組隨機的簽章金鑰，供 HS256 JWT 使用。

### 3. 講義後作業

**概念驗證題**

1. 序列化與反序列化分別是什麼？
2. PHP 中哪兩個函數負責序列化與反序列化？
3. 為什麼直接對使用者輸入的字串做 `unserialize` 很危險？
4. 在 Arch Linux 上，用 PHP 執行序列化測試的指令是什麼？

**對應挑戰（Natas 26-28）**

- Natas 26：觀察網頁中的序列化資料，嘗試修改後反序列化。
- Natas 27：較進階的反序列化，需構造特定物件屬性。
- Natas 28：綜合反序列化與其他 Web 概念的關卡。

### 4. 分級提示與參考作答

**提示一**：查看瀏覽器開發人員工具的 Application / Cookies 與 LocalStorage，確認身分狀態是存在伺服器的 Session ID，還是客戶端的 JWT。如果是 JWT，將它貼到 jwt.io，觀察 header 與 payload 是什麼，簽章使用的演算法是哪一種。

**提示二**：JWT 的預設內容只是 Base64 編碼，不是加密，所以不要把密碼或敏感資料放進 payload。若要嘗試變更權限，只能修改 payload 後重新簽章；若不知道伺服器的簽章金鑰，單靠修改 payload 而不重新簽章，伺服器會拒絕該 Token。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊 payload）</summary>

1. Session 是將登入狀態儲存在伺服器，只發給瀏覽器一個 Session ID；JWT 則將身分資訊簽章後直接交給客戶端儲存，伺服器驗證簽章即可。
2. JWT 預設只是 Base64 編碼，內容可被任何人解碼，只有簽章防止竄改；一旦簽發，在有效期內較難撤銷，盜取即代表身分竊取。
3. 常見 CTF 攻擊點包括將 alg 欄位改為 none、用弱金鑰爆破 HMAC、或將 payload 權限（如 role）改為 admin 後重新簽章。
4. 防禦方式包括使用強而長的簽章金鑰、設定短期有效期（exp）、驗證簽章演算法白名單、不要將敏感資料寫入 payload。
</details>

### 5. 完成勾選框

- [ ] Lesson 28 Natas 26-28（反序列化）已完成
- [ ] Natas 26 完成
- [ ] Natas 27 完成
- [ ] Natas 28 完成

---

[← 上一課：Lesson 27 Natas 22-25（PHP 行為）](unit6-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 29 Natas 29-33（Perl / PHP 內部） →](unit6-lesson3.html)
