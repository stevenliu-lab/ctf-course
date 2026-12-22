---
layout: page
title: "Lesson 19：用 curl 手動發 HTTP 請求"
---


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

[← 上一課：Lesson 18 同源政策 Same-Origin Policy](unit3-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 20 瀏覽器開發者工具看流量 →](unit4-lesson2.html)
