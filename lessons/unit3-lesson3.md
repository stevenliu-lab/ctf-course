---
layout: page
title: "Lesson 17：Cookie / Session（Natas 4-7）"
---


## 概念講解

HTTP 是「無狀態」的：伺服器每次收到請求都當作是新客戶端，不會記得你上次是誰。Cookie / Session 就像「會員卡」或「手環」，讓伺服器能辨認回來的使用者。

生活例子：去餐廳用餐，服務員不認識你，發給你一個號碼牌（Cookie）；下次你帶著號碼牌來，服務員就知道你是同一個人，並能查出你之前點過什麼（Session 資料存在伺服器端）。

Cookie 是伺服器發給瀏覽器的一小段文字，瀏覽器後續請求時會自動帶回。Session 則是伺服器端記錄的使用者狀態，通常透過 Cookie 中的 Session ID 來關聯。

在 Natas 4-7 中，很多關卡就是「伺服器過度信任客戶端送來的資訊」，例如改 Cookie 或改 header 就能繞過檢查，這就是「信任客戶端」的典型弱點。

## Arch Linux 指令範例

```bash
curl -b "loggedin=1" https://example.com
curl -c cookies.txt -b cookies.txt https://example.com
curl -H "Referer: http://natas5.example.com" https://example.com
curl -H "User-Agent: hacker-browser" https://example.com
```

- `curl -b`：帶入 Cookie 發送請求（像出示會員卡）。
- `curl -c`：將伺服器回傳的 Cookie 儲存到檔案。
- `curl -H`：自訂 header，例如修改 Referer 或 User-Agent。
- 搭配 `-c` 與 `-b` 可維持同一個 Session 進行多次請求。

## 作業

### 概念驗證題

Q1. Cookie 的主要用途是什麼？
A. 加密網頁內容　B. 讓伺服器記住使用者身份　C. 壓縮傳輸資料　D. 防止駭客攻擊

Q2. HTTP 為什麼被稱為「無狀態」？

### Natas 關卡挑戰

完成 Natas 4 到 Natas 7，練習修改 Referer header、User-Agent、Cookie 值，以及嘗試檔案包含（LFI），取得下一關密碼。

## 分級提示

提示一：Natas 4 檢查 Referer，用 `curl -e` 偽裝成從正確頁面連過來；Natas 5 檢查 User-Agent，用 `curl -A` 偽裝瀏覽器；Natas 6 檢查 Cookie，用 `curl -b` 修改 Cookie 值。

提示二：Natas 7 涉及檔案包含（LFI），透過 URL 參數指定檔案路徑，嘗試讀取不該讀取的系統檔案，例如 `/etc/natas_webpass/natas8`（僅作路徑範例，不代表實際答案）。

<details><summary>參考解答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。Cookie 讓伺服器能在無狀態的 HTTP 上辨認並記住使用者身份。
Q2 答案：伺服器每次處理請求都獨立，不會預設記得之前與同一瀏覽器的互動，需靠 Cookie / Session 輔助維持狀態。
Natas 提示：本處不寫出 Natas 密碼。若卡住，先用瀏覽器開發人員工具（F12）查看 Request Header 與 Cookie，再用 `curl -H` / `-b` 逐一嘗試修改；LFI 關卡嘗試將 URL 參數指向系統敏感路徑。
</details>

---

[← 上一課：Lesson 16 HTTPS/TLS 加密通訊](unit3-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 18 同源政策 Same-Origin Policy →](unit3-lesson4.html)
