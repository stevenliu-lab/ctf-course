---
layout: page
title: "Lesson 21：Burp Suite 攔截與修改請求"
---


### 概念講解

Burp Suite 是一個 Web 滲透測試平台，其中的 **Proxy**（代理）功能可以夾在瀏覽器與伺服器之間，攔截所有流量。

生活例子：你寫信給朋友，信先送到郵局。Burp Proxy 就像郵局的職員，把信攔下來，你可以趁信還沒送達時開信、改字、加東西，再寄出去；也可以把回信攔下來看再決定要不要給收件人。

常用功能：
- **Intercept**：攔截請求，允許你修改後再放行。
- **Repeater**：把某個請求重複發送，適合嘗試不同參數。
- **Intruder**：自動化嘗試大量不同值（例如暴力破解）。
- **Decoder**：編碼/解碼（base64、urlencode、hex 等）。

### Arch Linux 指令範例

安裝 Burp Suite（Community 版需從 AUR 或官網）：

```bash
# 使用 yay 安裝 AUR 版本
yay -S burpsuite
```

啟動 Burp Suite：

```bash
burpsuite
```

首次啟動選擇「Temporary project」，使用「Use Burp defaults」，就會開啟 Proxy 監聽（預設 `127.0.0.1:8080`）。

設定 Firefox 代理到 Burp：
1. 打開 Firefox → 設定 → 搜尋「Proxy」→ 手動設定代理。
2. HTTP Proxy：`127.0.0.1`，Port：`8080`。
3. 勾選「也針對 HTTPS 使用此代理」。
4. 安裝 Burp 的 CA 憑證（瀏覽器連 `http://burpsuite` 下載並匯入）。

用 curl 發一個經過 Burp 的請求（測試代理是否通）：

```bash
curl -x http://127.0.0.1:8080 -i http://example.com
```

在 Repeater 手動重發請求：於 Intercept 分頁將請求送到 Repeater，修改參數後點 Send 觀察回應變化。

### 作業

#### 概念驗證題

**Q1. Burp Proxy 攔截請求後，如果你不做任何修改直接按「Forward」，會發生什麼？**

提示一：Forward 的意思是「轉寄」，把攔下來的請求原樣送給伺服器。

提示二：這就像沒拆信就把信交給收件人，伺服器收到跟平常一樣的請求。

<details>
<summary>點我查看答案</summary>

請求會原樣送到伺服器，伺服器回覆後再原樣送回瀏覽器。頁面表現與不經過攔截時相同，但流量都經過了 Burp，你可以在 History 分頁回頭檢查。
</details>

**Q2. Repeater 與 Intruder 的差別是什麼？**

提示一：Repeater 是你手動修改後一個一個發，適合細細試探。

提示二：Intruder 是自動化批次發大量請求，適合嘗試很多組不同的參數。

<details>
<summary>點我查看答案</summary>

Repeater 適合人工手動修改參數並逐條觀察回應；Intruder 則能自動化發送大量帶不同負載（payload）的請求，常用於暴力破解或參數探測。使用 Intruder 需要謹慎，避免對目標造成過大負載。
</details>

#### Natas 關卡挑戰

搭配 **Natas 12、13** 練習檔案上傳與 Burp 攔截：

- Natas 12：上傳檔案時伺服器會檢查副檔名，用 Burp 攔截上傳請求，修改檔名繞過檢查。
- Natas 13：伺服器會檢查檔案是否為合法圖片（檢查檔頭），用 Burp 在圖片檔頭後加入 PHP 程式碼再上傳。

建議步驟：
1. 開啟 Burp Proxy，將 Intercept 設為「on」。
2. 在瀏覽器上傳一個測試檔案，請求會被攔下來。
3. 在 Burp 修改請求中的檔名或內容，再 Forward。
4. 觀察伺服器回應，確認是否成功上傳並執行。

> 提示：Burp Community 版有些進階功能受限，Proxy 與 Repeater 足夠完成這些關卡。

---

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
