---
layout: page
title: "Lesson 20：瀏覽器開發者工具看流量"
---


### 1. 概念講解

結論先說：瀏覽器開發者工具（DevTools，按 F12 開啟）是查看瀏覽器與伺服器之間真實流量的最直接工具。Network 分頁記錄每一個 HTTP 請求與回應，你能看到請求方法、網址、狀態碼、請求/回應 Header、Cookie，以及回應內容；Elements 分頁則顯示目前頁面的 HTML 結構，適合檢查前端限制，例如表單的 `required`、`maxlength`、`pattern`、隱藏欄位 `type="hidden"`，或 JavaScript 加上的按鈕停用；Console 分頁顯示 JavaScript 執行錯誤與 log，也可以直接在裡面執行 JavaScript 指令；Application 分頁則管理本端儲存，左側的 Cookies 能查看與編輯該網域的 Cookie，Local Storage 與 Session Storage 則儲存網頁端自己的資料。

生活例子：想像超市結帳時，櫃檯上的螢幕顯示「會員折扣價 100 元」，這是前端（Elements）讓你看到的價格；但真正扣款時，收銀機會向伺服器發出請求，伺服器才決定最終金額（Network）。如果你只改了螢幕顯示的數字，並不代表收銀機會照你改的金額扣款；前端限制就像「只能在這裡輸入數字」的提醒，伺服器收到請求後還是會重新檢查。DevTools 能讓你看見兩邊真正傳送了什麼，而不是只看瀏覽器渲染後的畫面。

常見誤解：以為在 DevTools 裡修改網頁內容或 Cookie 就會永久改變網站，事實上 DevTools 的修改只存在你本機這次的瀏覽器工作階段，重新整理或關閉標籤頁後就會恢復；另外以為 Network 只顯示圖片與樣式表，其實所有 XMLHttpRequest、fetch 與表單送出的請求都會出現在這裡。還有一個誤解是認為「前端檢查通過就安全」，許多網站只在 JavaScript 裡檢查輸入，伺服器端完全沒驗證，這就變成 CTF 常見的「客戶端驗證可繞過」弱點。

跟 CTF 的關係：Natas 8-11 等 Web 關卡常考前端限制與 Cookie 操作，例如表單送出前用 JavaScript 檢查欄位、伺服器依 Cookie 值判斷身分。你可以用 DevTools 的 Network 觀察送出表單後的請求參數，用 Application 編輯 Cookie 再重新整理，或用 Console 執行 JavaScript 繞過前端檢查。掌握這些分頁，是從「看網頁」進階到「檢視與修改請求」的第一步，也為後續學習 Burp Suite 攔截流量打好基礎。

### 2. 指令範例（Arch Linux）

在 Arch Linux 終端機下，先安裝 Firefox 瀏覽器，以便按 F12 開啟開發者工具：

```bash
pacman -S firefox
```

這會從 Arch 官方倉庫下載並安裝 Firefox，供後續用 DevTools 觀察網頁流量。

開啟 Firefox 並載入目標網頁，準備觀察流量：

```bash
firefox http://example.com
```

這會啟動 Firefox 並打開指定網頁，接著按 F12 就能切換到 Network、Elements、Console 與 Application 分頁。

在終端機印出回應 Header，與 DevTools Network 分頁看到的標頭對照：

```bash
curl -i http://example.com
```

這會顯示伺服器回應的狀態碼與 Header，讓你確認 Set-Cookie、伺服器類型與快取設定等資訊。

攜帶指定 Cookie 發送請求，驗證修改 Cookie 後伺服器的反應：

```bash
curl -b "session=你的cookie值" -i http://example.com
```

這會把名為 session 的 Cookie 帶上請求，`-i` 則一併印出回應 Header，方便與 DevTools Application 分頁裡的 Cookie 對照驗證。

### 3. 作業

#### 概念驗證題

**Q1. DevTools 的 Network、Elements、Console、Application 各分別能看什麼？修改後的內容會永久儲存在網站上嗎？**

**Q2. 你懷疑某個前端限制（例如表單欄位長度或隱藏欄位）可以被繞過，該如何用 DevTools 驗證？**

#### Natas 關卡挑戰

搭配 **Natas 8-11** 練習用 DevTools 分析頁面：

- Natas 8：查看頁面原始碼與提示，找出 secret 的編碼方式。
- Natas 9：在 Network 分頁觀察送出表單後的請求，確認參數名稱。
- Natas 10：觀察伺服器如何過濾輸入，找出被擋下的字元。
- Natas 11：查看回應內容與隱藏欄位，推測加密規律。

> 提示：先用 DevTools 收集資訊，再用 curl 重複發請求驗證。

### 4. 分級提示與參考作答

**Q1 提示一**：Network 記錄瀏覽器與伺服器之間的網路請求與回應；Elements 顯示目前頁面的 HTML 與前端限制；Console 顯示 JavaScript 錯誤並可執行指令；Application 則管理 Cookies 與本端儲存。

**Q1 提示二**：DevTools 的修改只在你本機這次工作階段生效，重新整理後會恢復，不會永久改變網站。

**Q2 提示一**：打開 **Application** 分頁，左側找到 **Cookies**，點選網域即可看到所有 Cookie；雙擊 Cookie 值就能編輯，修改後重新整理頁面觀察變化。

**Q2 提示二**：在 **Elements** 分頁找到表單或隱藏欄位，雙擊屬性（例如移除 `required` 或修改 `maxlength`）後再送出表單，觀察伺服器是否接受；也可用 Console 執行 JavaScript 繞過前端檢查。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊答案）</summary>

Q1 答案：Network 能看見請求方法、網址、狀態碼、Header、Cookie 與內容；Elements 能看見 HTML 結構與前端限制；Console 能看見 JavaScript 錯誤與 log；Application 能看見 Cookies、Local Storage 與 Session Storage。修改只存在本機，重新整理後恢復，不會永久儲存在網站上。

Q2 答案：在 Application → Cookies 分頁編輯 Cookie 值後重新整理；或在 Elements 分頁移除前端限制屬性後送出表單；也可用 Console 執行 JavaScript。再用 `curl -b "名稱=新值" -i 網址` 在終端機重現相同請求，確認伺服器反應。

Natas 提示：本處不寫出 Natas 密碼。建議先用 DevTools 收集資訊，再用 curl 驗證猜測，不要直接找完整答案。

</details>

### 5. 完成勾選框

- [ ] 第 20 課：瀏覽器開發者工具看流量（Natas 8-11）已完成
- [ ] Natas 8 完成
- [ ] Natas 9 完成
- [ ] Natas 10 完成
- [ ] Natas 11 完成

---

[← 上一課：Lesson 19 用 curl 手動發 HTTP 請求](unit4-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 21 Burp Suite 攔截與修改請求 →](unit4-lesson3.html)
