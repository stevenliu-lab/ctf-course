---
layout: page
title: "Lesson 15：HTTP 請求與回應（Natas 0-3）"
---


## 概念講解

HTTP 像是「寫信與收信」：瀏覽器（客戶端）發出請求，伺服器回覆內容。請求包含「方法」（GET 索取資料、POST 送出資料）、「路徑」（要哪個網頁）與「header」（附加說明，例如用什麼瀏覽器）。回應包含「狀態碼」（200 代表成功、404 代表找不到、403 代表禁止）與內容體。

生活例子：你到便利商店買東西，GET 就像問「這裡有賣牛奶嗎？」，POST 就像填單付款買下牛奶；狀態碼 200 就是店員遞給你牛奶，404 就是店員說「沒賣這項」，403 就是「這項不對外售賣」。

Header 像是信封上的註記，告訴伺服器你是誰、用什麼語言、來自哪個頁面。很多 Natas 關卡就是靠「看原始碼」或「改 header」就能過關。

## Arch Linux 指令範例

```bash
curl -I https://example.com
curl -v https://example.com
curl -A "Mozilla/5.0" https://example.com
curl -e "https://referer.example.com" https://example.com
curl -b "name=value" https://example.com
```

- `curl -I`：只看回應 header（狀態碼、伺服器類型等）。
- `curl -v`：詳細顯示請求與回應過程，像「開啟信封看裡面」。
- `curl -A`：偽裝 User-Agent（告訴伺服器你用什麼瀏覽器）。
- `curl -e`：設定 Referer（告訴伺服器你從哪個頁面連過來）。
- `curl -b`：帶入 Cookie（稍後在第 3 課詳細說明）。

## 作業

### 概念驗證題

Q1. HTTP 狀態碼 404 代表什麼？
A. 成功　B. 找不到網頁　C. 禁止存取　D. 伺服器錯誤

Q2. `curl -I` 與 `curl -v` 的主要差別是什麼？

### Natas 關卡挑戰

完成 Natas 0 到 Natas 3，練習檢視網頁原始碼、找尋隱藏檔案、查看目錄列表與 robots.txt，取得下一關密碼。

## 分級提示

提示一：用瀏覽器「檢查元素」或 `curl -v` 看網頁原始碼，密碼或線索常藏在 HTML 註解 `<!-- -->` 裡。

提示二：Natas 2 可嘗試直接開啟隱藏的圖片檔案；Natas 3 可查看 `/robots.txt`，裡面通常列出不希望被搜尋引擎索引的路徑。

<details><summary>參考解答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。404 代表請求的資源在伺服器上找不到。
Q2 答案：`-I` 只取回應 header（不含內容體），適合快速查狀態碼；`-v` 顯示完整請求與回應細節，適合除錯。
Natas 提示：本處不寫出 Natas 密碼。若卡住，先用瀏覽器檢視原始碼搜尋可疑註解或檔名，再搭配 `curl` 直接請求隱藏資源。
</details>

---

[← 上一課：Lesson 14 shell escape 脫出受限環境](unit2-lesson9.html) | [回課程目錄](../index.html) | [下一課：Lesson 16 HTTPS/TLS 加密通訊 →](unit3-lesson2.html)
