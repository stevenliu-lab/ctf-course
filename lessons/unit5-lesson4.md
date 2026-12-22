---
layout: page
title: "Lesson 25：越權/IDOR（PortSwigger lab）"
---


### 1. 概念講解

IDOR（Insecure Direct Object Reference，不安全的直接物件參照）是一種越權（Broken Access Control）漏洞，攻擊者藉由修改請求中的資源識別碼，存取本不屬於自己的資料。

結論先行：IDOR 的核心問題在於伺服器「只信任客戶端傳來的 ID」，沒有在伺服器端確認請求者是否擁有該資源的存取權限。只要伺服器根據 URL 參數、表單欄位或 API 身分中的 ID 直接回傳資料，而不做授權驗證，攻擊者就能把 id=1001 改成 id=1002，直接看到別人的訂單、個人檔案或貼文。

生活例子：這就像飯店走廊上每扇房門都貼著房號，但門鎖沒開。你住 301 號房，手上的房卡只能開自己房門，但如果服務人員只看房號不核對房客身分，你謊稱要找 302 號，他就幫你打開 302 號房門，讓你進去翻看別人的行李。IDOR 就像這個「只看房號不核對身分」的服務人員，伺服器只依據你給的房號（ID）給你房間，不確認你是不是該房間的房客。

常見誤解：很多人以為 IDOR 只發生在 URL 的 id= 參數，其實 POST 請求的 body、JSON 欄位、甚至 HTTP Header 都可能藏著可被竄改的資源 ID。另一個誤解是「改 ID 就算駭客攻擊，一定很複雜」，事實上 IDOR 常只需要在瀏覽器地址列把數字改大或改小就能重現，危險性遠高於一般人想像。

跟 CTF 的關係：IDOR 是 Web Exploitation 類題目的常見考點，PortSwigger Web Security Academy、picoCTF 等平台都有對應關卡。練習 IDOR 能培養「觀察請求參數、比對不同身分回應」的能力，這正是從事滲透測試與漏洞賞金時最實用的基礎技能之一。

### 2. 指令範例（Arch Linux）

在 Arch Linux 終端機下使用 curl 模擬請求，僅供在授權測試環境（如 PortSwigger lab）操作：

```bash
curl 'http://localhost:8080/account?id=1001'
```

這條指令會傳送一個不帶登入狀態的請求，查看 id 為 1001 的帳戶資源，回應內容即為該 ID 對應的資料。

```bash
curl 'http://localhost:8080/account?id=1002'
```

這條指令將資源 ID 改為 1002，用來確認伺服器是否會不加檢查地回傳別人的帳戶資料。

```bash
curl --cookie 'session=abc123' 'http://localhost:8080/account?id=1001'
```

這條指令攜帶一組 session Cookie，模擬已登入的使用者身分，再次請求 id 為 1001 的資源，觀察登入狀態下的回應差異。

```bash
curl -s 'http://localhost:8080/account?id=1001' > resp1.txt
```

這條指令靜默抓取 id 為 1001 的回應並存到 resp1.txt，方便之後與其他 ID 的結果做比對。

```bash
curl -s 'http://localhost:8080/account?id=1002' > resp2.txt
```

這條指令靜默抓取 id 為 1002 的回應並存到 resp2.txt，準備與 resp1.txt 內容對比。

```bash
diff resp1.txt resp2.txt
```

這條指令用 diff 比對兩份回應檔，若內容不同且 id 變更後出現他人資料，即可初步判斷存在 IDOR 越權問題。

### 3. 講義後作業

**概念驗證題**

1. IDOR 的全名是什麼？它屬於哪種類型的漏洞？
2. 為什麼「只依賴 URL 參數中的 ID」會造成越權？
3. 舉一個生活中類似 IDOR 的例子。
4. 防禦 IDOR 的基本做法是什麼？

**對應挑戰（PortSwigger lab）**

- [User ID controlled by request parameter](https://portswigger.net/web-security/access-control/lab-user-id-controlled-by-request-parameter)（apprentice 級）— 改 id 參數看別人的帳號頁。
- [User ID controlled by request parameter, with unpredictable user IDs](https://portswigger.net/web-security/access-control/lab-user-id-controlled-by-request-parameter-with-unpredictable-user-ids)（apprentice 級）— ID 變成 GUID 時去哪裡找。
- picoCTF：相關越權/IDOR Web Exploitation 題目。

### 4. 分級提示與參考作答

**提示一**：觀察請求 URL 或表單中是否帶有數字 ID（如 `id=123`），嘗試將數字改小或改大，看看回應是否切換成本不該屬於你的資料。

**提示二**：若伺服器回應隨 ID 改變，且沒有驗證你是該資源擁有者，即可能存在 IDOR。搭配已登入的 Cookie 一起測試，確認是在已登入狀態下發生的越權。

**提示三**：不要只盯著 URL 參數，檢查 POST body、JSON 欄位與 HTTP Header，同樣可能隱藏可被竄改的資源 ID，避免遺漏攻擊面。

<details>
<summary>參考作答（點擊展開，不含完整攻擊 payload）</summary>

1. IDOR 全名為 Insecure Direct Object Reference（不安全的直接物件參照），屬於越權（Broken Access Control）漏洞。
2. 因為伺服器只依據客戶端傳來的 ID 直接取得資料，沒有確認請求者是該資源的合法擁有者，攻擊者改掉 ID 就能存取他人資料。
3. 飯店房間門只看房號不核對房客，憑房號就能進房，類似只憑 ID 就給資料的做法。
4. 伺服器應在每次請求時，於後端驗證使用者是否有權限存取該 ID 對應的資源（伺服器端授權檢查），而不能只信任客戶端傳來的 ID。
</details>

### 5. 完成勾選框

- [ ] Lesson 25 越權/IDOR（PortSwigger lab）已完成

---

[← 上一課：Lesson 24 XSS](unit5-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 26 SSRF、檔案上傳進階 →](unit5-lesson5.html)
