---
layout: page
title: "Lesson 15：HTTP 請求與回應（Natas 0-3）"
---


### 1. 概念講解

HTTP 是網頁世界的「通用語言」，簡單來說，就是瀏覽器跟伺服器之間傳訊息的規則。當你在網址列輸入網址並按下 Enter，瀏覽器就會依照 HTTP 規則，向伺服器發出一個「請求」（Request），伺服器收到後再回覆一個「回應」（Response）。這個請求與回應的來回，就是網頁能正常顯示內容的基礎。

生活例子可以把 HTTP 想像成餐廳點餐：瀏覽器是客人，伺服器是廚房。GET 請求就像問菜單「這裡有什麼可以點？」，伺服器回應 200 就代表「有，這裡是菜單內容」；POST 請求就像填單送出訂單「我要一份漢堡」，伺服器回應 200 代表訂單已接受並處理。狀態碼 404 就像服務生說「這道菜賣完了，找不到」，403 就像「這道菜不對外供應，禁止存取」。

為什麼要區分 GET 與 POST？因為 GET 是「索取資料」，原則上不應該改變伺服器上的任何內容，適合用來讀取網頁或搜尋；POST 是「送出資料」，可能會新增、修改或刪除伺服器資料，適合用來登入、註冊或提交表單。混用兩者會導致資料意外被更動，或讓搜尋引擎抓取不應該被索引的頁面。

常見誤解是以為 HTTP 回應只有「網頁內容」，其實回應還包含狀態碼與 header，這些中間資訊往往比網頁內容更重要，因為它們告訴你請求成功了沒、伺服器是什麼、有沒有跳轉到其他頁面。另一個誤以為是 HTTP 本身有加密，事實上一般 HTTP 是明文傳輸，任何人在網路中間都能看見內容，敏感資料應該用 HTTPS。

跟 CTF 的關係：很多 Web 題目（例如 Natas）就是透過觀察 HTTP 請求與回應來解題。你可以透過 `curl` 查看伺服器回傳的 header、狀態碼，甚至偽裝瀏覽器身分或自定義 header，繞過某些限制。理解 HTTP 結構是進階 Web 滲透的起點，沒有這個基礎，後續學習 Cookie、Session、SQL Injection 都會困難。


### 2. 指令範例（Arch Linux）

查看伺服器回應的 header 與狀態碼：

```bash
curl -I https://example.com
```

`-I` 只取回應標頭，不會下載網頁內容，適合快速確認狀態碼（例如 200、404、403）與伺服器類型。

查看請求與回應的完整過程：

```bash
curl -v https://example.com
```

`-v`（詳細模式）會顯示發出的請求 header、伺服器的回應 header 以及內容體，像「打開信封看裡面」，適合除錯。

偽裝瀏覽器身分（User-Agent）：

```bash
curl -A "Mozilla/5.0" https://example.com
```

`-A` 設定 User-Agent header，告訴伺服器你使用什麼瀏覽器，有些網站會依據這個資訊回傳不同內容或擋掉非瀏覽器請求。

設定來源頁面（Referer）：

```bash
curl -e "https://referer.example.com" https://example.com
```

`-e` 設定 Referer header，告訴伺服器你是從哪個頁面連過來的，有些網站會檢查 Referer 來防止外部直接連結。

帶入 Cookie：

```bash
curl -b "name=value" https://example.com
```

`-b` 將 Cookie 送給伺服器，伺服器透過 Cookie 辨識使用者身分或狀態，這在需要登入後才能查看的頁面上很有用。


### 3. 講義後作業

#### 概念驗證題

Q1. HTTP 狀態碼 404 代表什麼？
A. 成功　B. 找不到網頁　C. 禁止存取　D. 伺服器錯誤

Q2. `curl -I` 與 `curl -v` 的主要差別是什麼？

#### Natas 關卡挑戰

完成 Natas 0 到 Natas 3，練習檢視網頁原始碼、找尋隱藏檔案、查看目錄列表與 robots.txt，取得下一關密碼。

Natas 4 及之後的關卡先不用做，等 Lesson 9 再回來處理。本課只要求完成 Natas 0 到 3。


### 4. 分級提示與參考作答

**提示一**：用瀏覽器「檢查元素」或 `curl -v` 看網頁原始碼，密碼或線索常藏在 HTML 註解 `<!-- -->` 裡。

**提示二**：Natas 2 可嘗試直接開啟隱藏的圖片檔案；Natas 3 可查看 `/robots.txt`，裡面通常列出不希望被搜尋引擎索引的路徑。

<details><summary>參考作答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。404 代表請求的資源在伺服器上找不到。
Q2 答案：`-I` 只取回應 header（不含內容體），適合快速查狀態碼；`-v` 顯示完整請求與回應細節，適合除錯。
Natas 提示：本處不寫出 Natas 密碼。若卡住，先用瀏覽器檢視原始碼搜尋可疑註解或檔名，再搭配 `curl` 直接請求隱藏資源。
</details>


### 5. 完成勾選框

- [ ] Lesson 15 HTTP 請求與回應（Natas 0-3）已完成

---

[← 上一課：Lesson 14 shell escape 脫出受限環境](unit2-lesson9.html) | [回課程目錄](../index.html) | [下一課：Lesson 16 HTTPS/TLS 加密通訊 →](unit3-lesson2.html)
