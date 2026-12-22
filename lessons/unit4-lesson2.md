---
layout: page
title: "Lesson 20：瀏覽器開發者工具看流量"
---


### 概念講解

瀏覽器開發者工具（Developer Tools，簡稱 DevTools）像是瀏覽器內建的「X 光機」，可以看見瀏覽器跟伺服器之間傳了什麼東西。

生活例子：你買了一件網路商品，快遞員送到門口。DevTools 就像你在簽收前把包裹打開，看裡面是什麼、標籤寫了什麼、有沒有夾帶什麼東西。

按下 `F12`（或 `Ctrl+Shift+I`）打開 DevTools，切到 **Network**（網路）分頁，重新整理頁面，就會看到所有請求列表。點選任一請求，可以看：
- Request header：瀏覽器送給伺服器的資訊（Cookie、User-Agent、Referer）。
- Response header：伺服器回覆的資訊（Set-Cookie、伺服器類型）。
- Response body：伺服器回覆的內容（HTML、JSON、圖片）。
- Cookies：儲存在瀏覽器的小資料。

### Arch Linux 指令範例

這課主要用圖形介面，不需要終端機指令，但你可以先用 curl 驗證 DevTools 看到的內容：

打開 Firefox 開發者工具：

```bash
firefox http://natas8.natas.labs.overthewire.org
```

按下 `F12` → 點選 **Network** → 重新整理頁面。

用 curl 重現 DevTools 抓到的請求（以帶 Cookie 為例）：

```bash
curl -b "natas8=你的cookie值" -i http://natas8.natas.labs.overthewire.org
```

查看一個網頁的所有連結與表單（可搭配 grep 看網頁原始碼）：

```bash
curl -s http://example.com | grep -o 'href="[^"]*"'
```

### 作業

#### 概念驗證題

**Q1. DevTools Network 分頁能看見什麼？不能看見什麼？**

提示一：Network 記錄的是瀏覽器與伺服器之間的「網路請求與回應」，包含 header 與內容。

提示二：它看不到伺服器內部的程式碼、資料庫內容，也看不到使用者沒有發出的請求。

<details>
<summary>點我查看答案</summary>

能看見：每個請求的方法、網址、狀態碼、請求/回應 header、請求/回應內容（body）、Cookie、載入時間。不能看見：伺服器後端程式碼、資料庫資料、其他使用者的請求，以及未由瀏覽器發出的網路活動。
</details>

**Q2. 你懷疑某個 Cookie 被改動會影響頁面內容，該如何在 DevTools 裡修改並測試？**

提示一：打開 **Application**（應用程式）分頁，左側找到 **Cookies**，點選網域後能看到所有 Cookie。

提示二：雙擊 Cookie 的值就能編輯，修改後重新整理頁面，觀察內容是否改變；也可用 curl 帶新的 `-b` 值驗證。

<details>
<summary>點我查看答案</summary>

在 DevTools 的 Application → Cookies 分頁找到目標網域，雙擊 Cookie 值進行修改，再重新整理頁面觀察變化。也可用 `curl -b "名稱=新值" -i 網址` 在終端機重現相同請求，確認伺服器的反應。
</details>

#### Natas 關卡挑戰

搭配 **Natas 8-11** 練習用 DevTools 分析頁面：

- Natas 8：查看頁面原始碼與提示，找出 secret 的編碼方式。
- Natas 9：在 Network 分頁觀察送出表單後的請求，確認參數名稱。
- Natas 10：觀察伺服器如何過濾輸入，找出被擋下的字元。
- Natas 11：查看回應內容與隱藏欄位，推測加密規律。

> 提示：先用 DevTools 收集資訊，再用 curl 重複發請求驗證。

---

[← 上一課：Lesson 19 用 curl 手動發 HTTP 請求](unit4-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 21 Burp Suite 攔截與修改請求 →](unit4-lesson3.html)
