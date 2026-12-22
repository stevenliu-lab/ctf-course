---
layout: page
title: "Lesson 25：越權/IDOR（PortSwigger lab）"
---


### 1. 概念講解

IDOR（Insecure Direct Object Reference，不安全的直接物件參照）是一種越權漏洞。網頁依據 URL 參數中的 ID 直接顯示資料，卻沒有檢查目前使用者是否有權限看該 ID 對應的資料。攻擊者改掉 ID 就能看走他人的資料。

生活例子：IDOR 就像飯店房間門上貼著房號，但門沒鎖。你住 301 號，發現隔壁 302 號的門也沒鎖，直接推開就能進去看別人的行李。伺服器只依據你給的房號（ID）給你房間，不確認你是不是該房間的房客。

常見場景：
- 瀏覽自己的訂單：`/orders?id=1001`，改成 `id=1002` 就看到別人的訂單。
- 看自己的個人檔案：`/profile?user_id=50`，改成 `user_id=51` 就看到別人的資料。
- 修改自己的貼文：`/edit-post?id=77`，改成其他人貼文的 id 就能竄改。

### 2. 指令範例（Arch Linux）

使用 curl 存取不同的資源 ID（僅示範，實際 PortSwigger lab 請在實驗環境操作）：

```bash
curl 'http://localhost:8080/account?id=1001'
curl 'http://localhost:8080/account?id=1002'
```

攜帶 Cookie 存取（模擬登入狀態）：

```bash
curl --cookie 'session=abc123' 'http://localhost:8080/account?id=1001'
```

比對兩個回應是否不同（用 diff 查看內容差異）：

```bash
curl -s 'http://localhost:8080/account?id=1001' > resp1.txt
curl -s 'http://localhost:8080/account?id=1002' > resp2.txt
diff resp1.txt resp2.txt
```

### 3. 講義後作業

**概念驗證題**

1. IDOR 的全名是什麼？它屬於哪種類型的漏洞？
2. 為什麼「只依賴 URL 參數中的 ID」會造成越權？
3. 舉一個生活中類似 IDOR 的例子。
4. 防禦 IDOR 的基本做法是什麼？

**對應挑戰（PortSwigger lab）**

- PortSwigger：IDOR（Insecure Direct Object Reference，apprentice 級）— 透過修改 ID 存取他人資源。
- picoCTF：相關越權/IDOR Web Exploitation 題目。

### 4. 分級提示

**提示一**：觀察請求 URL 中是否有數字 ID（如 `id=123`），嘗試將數字改小或改大，看看是否能看到本不該屬於你的資料。

**提示二**：若伺服器回應內容隨 ID 改變，且沒有驗證你是該資源的擁有者，即可能存在 IDOR。搭配 Cookie 一起測試，確認是在已登入狀態下發生的越權。

<details>
<summary>參考作答（點擊展開，不含完整攻擊 payload）</summary>

1. IDOR 全名為 Insecure Direct Object Reference（不安全的直接物件參照），屬於越權（Broken Access Control）漏洞。
2. 因為伺服器只依據參數中的 ID 直接取得資料，沒有確認請求者是該資源的合法擁有者，攻擊者改掉 ID 就能存取他人資料。
3. 飯店房間門沒鎖，憑房號就能進房，類似只憑 ID 就給資料的做法。
4. 伺服器應在每次請求時驗證使用者是否有權限存取該 ID 對應的資源（伺服器端授權檢查），而不能只信任客戶端傳來的 ID。
</details>

### 5. 完成勾選框

- [ ] 課 16 越權/IDOR（PortSwigger lab）已完成

---

[← 上一課：Lesson 24 XSS](unit5-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 26 SSRF、檔案上傳進階 →](unit5-lesson5.html)
