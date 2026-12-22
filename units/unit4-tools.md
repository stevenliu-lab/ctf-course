---
layout: page
---

# Unit 4：工具實作

## 課程說明

學習 Web 滲透測試常用工具：curl 手動發請求、瀏覽器開發者工具看流量、Burp Suite 攔截改請求，搭配 Natas 12-13 關卡實作。

你會學到：
- 用 curl 在終端機手動組裝 HTTP 請求，不靠瀏覽器。
- 用瀏覽器開發者工具（F12）查看請求與回應的 header 與內容。
- 用 Burp Suite 攔截、修改並重發 HTTP 請求。

搭配挑戰：Natas 12-13（編碼、弱加密、命令注入、檔案上傳）。

## 課表

| 課 | 概念（一句說明） | 工具 | 對應挑戰 | 完成 |
|----|------------------|------|----------|------|
| 10 | curl 可在終端機手動組裝並發送 HTTP 請求 | curl | Natas 8-11 | [ ] |
| 11 | 瀏覽器開發者工具可檢視請求與回應的 header 與內容 | Firefox/Chromium 開發者工具 | Natas 8-11 | [ ] |
| 12 | Burp Suite 可攔截、修改並重發 HTTP 請求 | Burp Suite | Natas 12-13 | [ ] |

## 環境準備（Arch Linux）

在 Arch Linux 上安裝所需工具：

```bash
sudo pacman -Sy curl firefox chromium
# Burp Suite Community 版本（AUR）
yay -S burpsuite
# 或者手動從 PortSwigger 官網下載 jar 檔案
```

> 提示：Natas 關卡需要帳號與密碼，請自行向帶課老師或關卡平台索取，講義不會直接給出密碼。

---

## 第 10 課：用 curl 手動發 HTTP 請求

### 概念講解

HTTP 是瀏覽器與伺服器溝通的語言。當你在瀏覽器網址列輸入網址並按下 Enter，瀏覽器會幫你組好一份「請求」送給伺服器，伺服器再回覆一份「回應」。

curl 是一個終端機工具，可以讓你**自己寫**請求，不需要瀏覽器幫忙。

生活例子：點外送。瀏覽器像是外送APP，你點幾下就下單；curl 就像你拿紙筆自己寫訂單條，直接交給店家，每一欄（要什麼、地址、電話）你都自己決定。

常見 curl 選項：
- `-X`：指定方法（GET、POST、PUT、DELETE）。
- `-d`：發送 POST 資料（表單內容）。
- `-H`：加入自訂 header（例如 Cookie、Content-Type）。
- `-b`：帶入 Cookie。
- `-u`：基本認證（使用者名稱:密碼）。
- `-i`：顯示回應 header。
- `-v`：顯示詳細請求與回應過程（偵錯用）。

### Arch Linux 指令範例

發送 GET 請求並看回應 header：

```bash
curl -i https://example.com
```

帶認證（Natas 關卡格式）並看詳細過程：

```bash
curl -u natas8:你的密碼 -v http://natas8.natas.labs.overthewire.org
```

發送 POST 資料（模擬登入表單）：

```bash
curl -X POST -d "username=admin&password=1234" http://example.com/login
```

帶 Cookie 發請求：

```bash
curl -b "session=abc123" -i http://example.com/profile
```

加入自訂 header（例如偽裝瀏覽器）：

```bash
curl -H "User-Agent: Mozilla/5.0" -i http://example.com
```

### 作業

#### 概念驗證題

**Q1. `-d` 跟 `-X GET` 有什麼不同？什麼時候用哪一個？**

提示一：`-d` 是用來放 POST 裡要傳給伺服器的內容，`-X` 是用來指定發請求的「方式」。

提示二：想把資料「寄出去」用 `-d`，只想「讀取」資料用 `-X GET`（或直接省略，因為 curl 預設就是 GET）。

<details>
<summary>點我查看答案</summary>

`-d` 會把 curl 自動改成 POST 方法，並把資料放在請求本體（body）傳給伺服器，適合提交表單。`-X GET` 明確指定用 GET 方法，資料通常放在網址後面（查詢字串），適合讀取頁面。兩者可搭配，例如用 `-X POST` 與 `-d` 一起發表單。
</details>

**Q2. 你要查詢 `http://example.com/search?q=ctf` 並且看回應 header，該下什麼 curl 指令？**

提示一：GET 請求可以省略 `-X GET`，直接寫網址即可。

提示二：用 `-i` 可以讓回應包含 header 區塊一起印出來。

<details>
<summary>點我查看答案</summary>

`curl -i "http://example.com/search?q=ctf"`。若要更詳細也可以加上 `-v`：`curl -iv "http://example.com/search?q=ctf"`。
</details>

#### Natas 關卡挑戰

去挑戰 **Natas 8、9、10、11**。這幾關練習用 curl 帶認證、發 POST 資料、處理編碼與弱加密。

建議解題順序：先用瀏覽器看頁面提示，再用 curl 手動發請求驗證你的猜測。

- Natas 8：練習 `-u` 帶認證，並把得到的 secret 解碼（base64 / rot13 / xor）。
- Natas 9：練習 `-d` 發送 POST，觸發命令注入。
- Natas 10：練習繞過輸入過濾，嘗試不同的特殊符號。
- Natas 11：觀察回應中的隱藏資訊，找出 XOR 加密的規律。

> 提示：不會做時先看網頁原始碼與提示文字，不要直接找答案。

---

## 第 11 課：瀏覽器開發者工具看流量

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

## 第 12 課：Burp Suite 攔截與修改請求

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
