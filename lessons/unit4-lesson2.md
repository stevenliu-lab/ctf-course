---
layout: page
title: "Lesson 20：瀏覽器開發者工具看流量"
---


### 1. 概念講解

結論先說：HTTP Header（標頭）跟 Cookie 是瀏覽器與伺服器每次溝通時，夾在請求或回應裡的「附註資訊」。瀏覽器發出請求時，會把使用者的身分紀錄（Cookie）塞進 Request Header 傳給伺服器；伺服器回應時，則可以在 Response Header 裡寫入 Set-Cookie，要求瀏覽器把某些資料記下來，下次造訪時自動帶回來。這兩者共同構成了網站「記住你是誰」的基礎機制。

生活例子：你常去的一間便利商店，店員認識你，知道你平常買什麼、累積了多少點數，是因為你隨身攜帶一張會員卡。Cookie 就像這張會員卡，儲存在你的瀏覽器裡，每次進入網站都自動亮給伺服器看；而 HTTP Header 則是你跟店員對話時夾帶的各種說明，例如「我使用什麼瀏覽器」、「我從哪個網頁連過來的」、「我希望用什麼語言閱讀」。有了這些附註，伺服器才能依照你的身分與偏好回應內容。

為什麼要學這個？因為瀏覽器會自動處理 Header 與 Cookie，大多數一般使用者完全察覺不到它們的存在；但對資安與 CTF 來說，這正是最常被檢視與操作的地方。如果你能從開發者工具抓出 Cookie，甚至修改它之後重新發送，就可能繞過簡單的身分檢查、取得更高權限。這就是「傳遞」的關鍵：伺服器信任的是瀏覽器帶來的 Cookie，而 Cookie 又完全掌握在你（使用者）手中。

常見誤解：很多人以為 Cookie 是伺服器「鎖住」的，使用者改不動；事實上 Cookie 存在瀏覽器本機，任何人都能用開發者工具或 curl 編輯。另一個誤解是以為 Header 只有伺服器能看，其實瀏覽器的開發者工具也能隨時檢視所有 Request Header 與 Response Header。

跟 CTF 的關係：Natas 等 Web 關卡大量考驗 Cookie 操作與 Header 分析，例如偽造代表管理員身分的 Cookie、竄改 Referer、偽裝 User-Agent。掌握 Header 與 Cookie 的傳遞方式，是從「單純看網頁」進階到「偽造請求」的第一步，也是後續使用 Burp Suite 攔截修改請求的基礎。

### 2. 指令範例（Arch Linux）

在 Arch Linux 終端機下，可用以下指令搭配開發者工具觀察 HTTP Header 與 Cookie：

開啟 Firefox，載入目標網頁，準備用開發者工具觀察流量：

```bash
firefox http://example.com
```

在看什麼：啟動 Firefox 瀏覽器並開啟指定網頁，為後續按 F12 開啟「開發者工具」的 Network 分頁做準備。

用 curl 發出攜帶 Cookie 的請求，並顯示回應 Header，重現 DevTools 抓到的內容：

```bash
curl -b "session=你的cookie值" -i http://example.com
```

在看什麼：`-b` 將名為 session 的 Cookie 帶上請求，`-i` 讓回應一併印出 Header，讓你看見伺服器收到 Cookie 後的回應。

查看網頁原始碼中所有的連結：

```bash
curl -s http://example.com | grep -o 'href="[^"]*"'
```

在看什麼：`-s` 安靜模式抓取 HTML，`grep` 篩選出所有 href 連結，快速掃描頁面內部的連結與表單。

只擷取回應 Header（不顯示網頁內容）：

```bash
curl -I http://example.com
```

在看什麼：`-I` 只抓取回應 Header，讓你看見伺服器傳回的 Set-Cookie、伺服器類型與快取設定等資訊。

### 3. 作業

#### 概念驗證題

**Q1. DevTools Network 分頁能看見什麼？不能看見什麼？**

**Q2. 你懷疑某個 Cookie 被改動會影響頁面內容，該如何在 DevTools 裡修改並測試？**

#### Natas 關卡挑戰

搭配 **Natas 8-11** 練習用 DevTools 分析頁面：

- Natas 8：查看頁面原始碼與提示，找出 secret 的編碼方式。
- Natas 9：在 Network 分頁觀察送出表單後的請求，確認參數名稱。
- Natas 10：觀察伺服器如何過濾輸入，找出被擋下的字元。
- Natas 11：查看回應內容與隱藏欄位，推測加密規律。

> 提示：先用 DevTools 收集資訊，再用 curl 重複發請求驗證。

### 4. 分級提示與參考作答

**Q1 提示一**：Network 記錄的是瀏覽器與伺服器之間的「網路請求與回應」，包含 header 與內容。

**Q1 提示二**：它看不到伺服器內部的程式碼、資料庫內容，也看不到使用者沒有發出的請求。

**Q2 提示一**：打開 **Application**（應用程式）分頁，左側找到 **Cookies**，點選網域後能看到所有 Cookie。

**Q2 提示二**：雙擊 Cookie 的值就能編輯，修改後重新整理頁面，觀察內容是否改變；也可用 curl 帶新的 `-b` 值驗證。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊答案）</summary>

Q1 答案：能看見：每個請求的方法、網址、狀態碼、請求/回應 header、請求/回應內容（body）、Cookie、載入時間。不能看見：伺服器後端程式碼、資料庫資料、其他使用者的請求，以及未由瀏覽器發出的網路活動。

Q2 答案：在 DevTools 的 Application → Cookies 分頁找到目標網域，雙擊 Cookie 值進行修改，再重新整理頁面觀察變化。也可用 `curl -b "名稱=新值" -i 網址` 在終端機重現相同請求，確認伺服器的反應。

Natas 提示：本處不寫出 Natas 密碼。Natas 8-11 主要考驗 Cookie 與 Header 分析；建議先用 DevTools 收集資訊，再用 curl 驗證猜測，不要直接找完整答案。

</details>

### 5. 完成勾選框

- [ ] 第 20 課：HTTP Header 與 Cookie 傳遞（瀏覽器開發者工具）已完成
- [ ] Natas 8 完成
- [ ] Natas 9 完成
- [ ] Natas 10 完成
- [ ] Natas 11 完成

---

[← 上一課：Lesson 19 用 curl 手動發 HTTP 請求](unit4-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 21 Burp Suite 攔截與修改請求 →](unit4-lesson3.html)
