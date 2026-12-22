---
layout: page
title: "Lesson 19：用 curl 手動發 HTTP 請求"
---


### 1. 概念講解

HTTP 是瀏覽器跟伺服器溝通的語言。結論先說：curl 是一個終端機工具，讓你不用瀏覽器，也能自己組織並發送 HTTP 請求，直接跟伺服器對話，看見最原始的請求與回應。

生活例子：點外送。瀏覽器就像外送APP，你在畫面點幾下就下單，APP幫你把訂單格式化好再送給店家；curl 就像你拿紙筆自己寫訂單條，把「要什麼、送哪裡、聯絡電話」每一欄都親自填好，直接交給店家。店家收到訂單條後會回覆一份確認單（就是 HTTP 回應），curl 會把這份回覆原樣印在終端機上，讓你看得一清二楚。

為什麼要學 curl？因為瀏覽器會自動幫你處理很多細節，例如自動加入 Cookie、處理重新導向、渲染網頁，這些自動行為有時會掩蓋伺服器真實的回應。用 curl 發請求，你看到的是沒有被瀏覽器修飾的原始內容，對除錯與滲透測試非常重要。

常見誤解：以為 curl 跟瀏覽器一樣受「同源政策」限制，其實 curl 不是瀏覽器，不受同源政策約束，可以直接請求任何網域。另外，curl 預設只印出回應內容（body），不印出回應 header，要看 header 需要加上 `-i` 或 `-v` 選項。

跟 CTF 的關係：在 Natas 等 Web 關卡中，很多關卡需要你帶認證（`-u`）、發表單資料（`-d`）、攜帶 Cookie（`-b`）或偽裝 Header（`-H`），這些全都可以用 curl 在終端機手動完成。curl 是 Web 滲透測試最基礎、最常用的工具之一，學會它才能進一步使用 Burp Suite 等進階工具。

### 2. 指令範例（Arch Linux）

在 Arch Linux 終端機下，可用以下 curl 指令練習手動發送 HTTP 請求：

發送 GET 請求並顯示回應 header：

```bash
curl -i https://example.com
```

這一條在取得 `example.com` 的網頁，並把回應的狀態碼與 header 一起印出來。

顯示詳細的請求與回應過程：

```bash
curl -v https://example.com
```

這一條在開啟偵錯模式，讓你看見 curl 發出的請求細節與伺服器的完整回應，適合排除問題。

發送 POST 資料，模擬登入表單：

```bash
curl -X POST -d "username=admin&password=1234" http://example.com/login
```

這一條在用 POST 方法把表單資料放在請求本體傳給伺服器，模擬提交登入表單。

帶基本認證存取 Natas 關卡：

```bash
curl -u 'natas8:你的密碼' http://natas8.natas.labs.overthewire.org
```

這一條在用使用者名稱與密碼進行基本認證，存取需要登入的 Natas 關卡頁面。

帶 Cookie 發請求：

```bash
curl -b "session=abc123" -i http://example.com/profile
```

這一條在把名為 session 的 Cookie 帶上請求，讓伺服器辨識你的登入狀態。

加入自訂 Header，偽裝成瀏覽器：

```bash
curl -H "User-Agent: Mozilla/5.0" -i http://example.com
```

這一條在加上 User-Agent Header，讓伺服器認為請求來自一般瀏覽器而非 curl。

### 3. 講義後作業

#### 概念驗證題

**Q1. `-d` 跟 `-X GET` 有什麼不同？什麼時候用哪一個？**

提示一：`-d` 是用來放 POST 裡要傳給伺服器的內容，`-X` 是用來指定發請求的「方式」。

提示二：想把資料「寄出去」用 `-d`，只想「讀取」資料用 `-X GET`（或直接省略，因為 curl 預設就是 GET）。

**Q2. 你要查詢 `http://example.com/search?q=ctf` 並且看回應 header，該下什麼 curl 指令？**

提示一：GET 請求可以省略 `-X GET`，直接寫網址即可。

提示二：用 `-i` 可以讓回應包含 header 區塊一起印出來。

#### Natas 關卡挑戰

去挑戰 **Natas 8、9、10、11**。這幾關練習用 curl 帶認證、發 POST 資料、處理編碼與弱加密。

建議解題順序：先用瀏覽器看頁面提示，再用 curl 手動發請求驗證你的猜測。

- Natas 8：練習 `-u` 帶認證，並把得到的 secret 解碼（base64 / rot13 / xor）。
- Natas 9：練習 `-d` 發送 POST，觸發命令注入。
- Natas 10：練習繞過輸入過濾，嘗試不同的特殊符號。
- Natas 11：觀察回應中的隱藏資訊，找出 XOR 加密的規律。

> 提示：不會做時先看網頁原始碼與提示文字，不要直接找答案。

### 4. 分級提示與參考作答

**提示一**：`-d` 會讓 curl 自動改用 POST 方法，並把資料放在請求本體（body）傳給伺服器；`-X` 只是指定請求方法，不會附帶本體資料。

**提示二**：`-i` 能讓回應的 header 與內容一起印出；若要更詳細的請求與回應過程，可加上 `-v`。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊答案）</summary>

Q1 答案：`-d` 會把 curl 自動改成 POST 方法，並把資料放在請求本體（body）傳給伺服器，適合提交表單。`-X GET` 明確指定用 GET 方法，資料通常放在網址後面（查詢字串），適合讀取頁面。兩者可搭配，例如用 `-X POST` 與 `-d` 一起發表單。

Q2 答案：`curl -i "http://example.com/search?q=ctf"`。若要更詳細也可以加上 `-v`：`curl -iv "http://example.com/search?q=ctf"`。

Natas 提示：本處不寫出 Natas 密碼。Natas 8-11 主要考驗帶認證請求、POST 表單資料、編碼解碼與弱加密；建議先用瀏覽器看頁面提示，再用 curl 驗證猜測，不要直接找完整答案。
</details>

### 5. 完成勾選框

- [ ] 第 10 課：curl 手動發請求（Natas 8-11）已完成
- [ ] Natas 8 完成
- [ ] Natas 9 完成
- [ ] Natas 10 完成
- [ ] Natas 11 完成

---

[← 上一課：Lesson 18 同源政策 Same-Origin Policy](unit3-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 20 瀏覽器開發者工具看流量 →](unit4-lesson2.html)
