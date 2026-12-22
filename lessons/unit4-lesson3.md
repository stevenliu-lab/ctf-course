---
layout: page
title: "Lesson 21：Burp Suite 攔截與修改請求"
---


### 1. 概念講解

Burp Suite 的 Proxy（代理）功能能夠夾在瀏覽器與伺服器之間，攔截所有 HTTP 流量，讓你在請求送達伺服器之前檢視與修改它，也是 Web 滲透測試與 CTF 中最常用的工具之一。

生活例子：你寫一封信給朋友，信先送到郵局。Burp Proxy 就像郵局的職員，在信送達之前把信攔下來，你可以趁這個機會開信看內容、修改文字、夾加東西，再決定要不要寄出去；收到回信時，也可以先攔下來檢查再交給收件人。

為什麼要這樣做：瀏覽器通常會把表單、Cookie、Header 等資料自動組裝成 HTTP 請求，但使用者沒有直接看到這些內容。透過 Burp Proxy，你可以看見請求長什麼樣，手動改動參數（例如把 `role=user` 改成 `role=admin`），然後再發送給伺服器，觀察伺服器會不會接受。這就是「攔截與修改請求」的核心價值。

常見誤解：很多人以為 Burp 只能「看」流量，不能改；或以為安裝 Burp 就能自動破解任何網站。事實上，Burp Proxy 預設只是把流量原樣轉送，要修改內容需要你手動開啟 Intercept 並編輯請求；自動化攻擊（例如暴力破解）則需搭配 Intruder，且只能用在你有權限測試的系統。

跟 CTF 的關係：在 Natas 等 Web CTF 關卡中，許多防禦機制只在前端（例如 JavaScript 或 HTML 的 accept 檢查）做驗證，後端並沒有同樣檢查。這時你可以用 Burp Proxy 攔截上傳請求，修改檔名或內容繞過前端限制；也能用 Repeater 反覆發送修改後的請求，觀察伺服器回應，找出繞過方法。掌握 Proxy 是攻破這類「客戶端驗證可繞過」關卡的關鍵。

常用功能：
- **Intercept**：攔截請求，允許你修改後再放行。
- **Repeater**：把某個請求重複發送，適合嘗試不同參數。
- **Intruder**：自動化嘗試大量不同值（例如暴力破解）。
- **Decoder**：編碼/解碼（base64、urlencode、hex 等）。

### 2. 指令範例

安裝 Burp Suite（Community 版需從 AUR 或官網）：

```bash
yay -S burpsuite
```

這會從 AUR 下載並編譯安裝 Burp Suite Community 版本。

啟動 Burp Suite：

```bash
burpsuite
```

執行後會開啟 Burp 介面，首次使用需選擇專案類型並接受預設設定，Proxy 會開始監聽本地端埠。

測試流量是否經過 Burp 代理：

```bash
curl -x http://127.0.0.1:8080 -i http://example.com
```

這會透過本地端 8080 埠的 Burp Proxy 發送請求，`-i` 會顯示伺服器回應的標頭，讓你確認代理是否正常轉送流量。

在 Firefox 中手動設定代理：開啟設定搜尋「Proxy」，將 HTTP Proxy 與 HTTPS Proxy 都設為 `127.0.0.1:8080`，並匯入 Burp 的 CA 憑證，才能攔截 HTTPS 流量。

### 3. 作業：概念驗證題

#### 概念驗證題

**Q1. Burp Proxy 攔截請求後，如果你不做任何修改直接按「Forward」，會發生什麼？**

提示一：Forward 的意思是「轉寄」，把攔下來的請求原樣送給伺服器。

提示二：這就像沒拆信就把信交給收件人，伺服器收到跟平常一樣的請求。

**Q2. Repeater 與 Intruder 的差別是什麼？**

提示一：Repeater 是你手動修改後一個一個發，適合細細試探。

提示二：Intruder 是自動化批次發大量請求，適合嘗試很多組不同的參數。

### 4. 分級提示與參考作答

<details>
<summary>Q1 參考作答（點我展開）</summary>

請求會原樣送到伺服器，伺服器回覆後再原樣送回瀏覽器。頁面表現與不經過攔截時相同，但流量都經過了 Burp，你可以在 History 分頁回頭檢查。
</details>

<details>
<summary>Q2 參考作答（點我展開）</summary>

Repeater 適合人工手動修改參數並逐條觀察回應；Intruder 則能自動化發送大量帶不同負載（payload）的請求，常用於暴力破解或參數探測。使用 Intruder 需要謹慎，避免對目標造成過大負載。
</details>

### 5. Natas 關卡挑戰

搭配 **Natas 12、13** 練習檔案上傳與 Burp 攔截：

- Natas 12：上傳檔案時伺服器會檢查副檔名，用 Burp 攔截上傳請求，修改檔名繞過檢查。
- Natas 13：伺服器會檢查檔案是否為合法圖片（檢查檔頭），用 Burp 在圖片檔頭後加入 PHP 程式碼再上傳。

建議步驟：
1. 開啟 Burp Proxy，將 Intercept 設為「on」。
2. 在瀏覽器上傳一個測試檔案，請求會被攔下來。
3. 在 Burp 修改請求中的檔名或內容，再 Forward。
4. 觀察伺服器回應，確認是否成功上傳並執行。

> 提示：Burp Community 版有些進階功能受限，Proxy 與 Repeater 足夠完成這些關卡。

## 進度勾選框

- [ ] 第 10 課：curl 手動發請求（Natas 8-11）
- [ ] 第 11 課：瀏覽器開發者工具看流量（Natas 8-11）
- [ ] 第 12 課：Burp Suite 攔截改請求（Natas 12-13）
- [ ] Natas 8 完成
- [ ] Natas 9 完成
- [ ] Natas 10 完成
- [ ] Natas 11 完成
- [ ] Natas 12 完成
- [ ] Natas 13 完成

## 建議學習順序

1. 先安裝工具並確認 curl 能正常使用。
2. 第 10 課：用 curl 發幾個 GET/POST 請求，熟悉 `-u`、`-d`、`-b`、`-H`。
3. 挑戰 Natas 8-11，用 curl 驗證你的想法。
4. 第 11 課：打開 DevTools，觀察 Natas 頁面的請求與 Cookie。
5. 第 12 課：安裝 Burp Suite，設定瀏覽器代理，攔截並修改 Natas 12-13 的上傳請求。
6. 全部關卡完成後，回頭把勾選框全打勾。

---

> 提醒：這些工具僅限用於你有權限測試的系統（如 Natas 練習關卡）。未經授權對他人系統進行滲透測試是違法的。

[← 上一課：Lesson 20 瀏覽器開發者工具看流量](unit4-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 22 SQL injection →](unit5-lesson1.html)
