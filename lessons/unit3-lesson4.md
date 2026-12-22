---
layout: page
title: "Lesson 18：同源政策 Same-Origin Policy（Natas 4-7）"
---


## 概念講解

同源政策（Same-Origin Policy, SOP）是瀏覽器的安全機制，限制網頁只能跟「同一個來源」的資源互動。來源由「協定、網域、埠號」三者全部相同才算同源。

生活例子：就像學校規定，同一班級的同學可以互相交換筆記，但不同班級的同學不能隨意閱讀對方的筆記。網頁 A 來自 `example.com`，就不能隨意讀取 `other-site.com` 上的資料，防止惡意網站竊取你在其他網站上的登入資料或隱私資訊。

三個要素全部相同才叫「同源」：
- 協定：http vs https 不同
- 網域：example.com vs other.com 不同
- 埠號：80 vs 8080 不同

任一不同，瀏覽器就會阻擋跨站請求或回應讀取。這是防止 XSS、CSRF 等跨站攻擊的重要防線，但也不是萬能，伺服器端仍需自行驗證輸入。

## Arch Linux 指令範例

```bash
curl https://example.com/page1.html
curl https://other-site.com/page2.html
python3 -m http.server 8000
python3 -m http.server 9000
```

- `curl` 不受同源政策限制（它不是瀏覽器），所以可直接請求任何網域。
- `python3 -m http.server` 快速開啟本機伺服器，可用來模擬同源與跨源測試（不同埠號 8000 vs 9000 即視為不同來源）。

## 作業

### 概念驗證題

Q1. 同源政策主要限制什麼？
A. 伺服器之間的資料傳輸　B. 瀏覽器網頁跨來源讀取資源　C. 使用者安裝軟體　D. 網域名稱註冊

Q2. 下列哪組網址被視為「同源」？
A. `http://example.com:80` 與 `https://example.com:80`　B. `http://example.com:80` 與 `http://example.com:8080`　C. `http://example.com` 與 `http://other.com`　D. `http://example.com:80` 與 `http://example.com:80`

### Natas 關卡挑戰

繼續完成 Natas 4 到 Natas 7，留意某些關卡雖可透過 `curl` 繞過瀏覽器限制，但實際攻擊情境中同源政策仍會阻擋惡意網頁跨站竊取資料。

## 分級提示

提示一：同源政策只限制「瀏覽器」內的網頁腳本（如 JavaScript），不限制 `curl` 等非瀏覽器工具；因此用 `curl` 測試時不會遇到同源阻擋。

提示二：判斷同源時要同時比對協定、網域、埠號；任一不同即為跨源，瀏覽器會預設阻擋 `fetch`、`XMLHttpRequest` 等跨來源讀取。

<details><summary>參考解答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。同源政策限制瀏覽器網頁跨來源讀取資源，防止惡意網站竊取其他網站資料。
Q2 答案：D。協定、網域、埠號全部相同才算同源。
Natas 提示：本處不寫出 Natas 密碼。Natas 4-7 主要考「信任客戶端」：修改 header、cookie、嘗試檔案包含；同源政策在此單元主要作為概念認識，實作上可用 `curl` 繞過瀏覽器限制進行測試。
</details>

---

## 進度勾選框

- [ ] 第 1 課：HTTP 請求與回應（Natas 0-3）
- [ ] 第 2 課：HTTPS/TLS 加密通訊（Natas 0-3）
- [ ] 第 3 課：Cookie / Session（Natas 4-7）
- [ ] 第 4 課：同源政策（Natas 4-7）

---

## 所有關卡進度

- [ ] Natas 0　- [ ] Natas 1　- [ ] Natas 2　- [ ] Natas 3
- [ ] Natas 4　- [ ] Natas 5　- [ ] Natas 6　- [ ] Natas 7

---

> 建議學習節奏：每課先閱讀概念並動手練習 Arch Linux 指令範例，再完成概念驗證題，最後挑戰對應 Natas 關卡。卡住時先看提示一，仍無法解決再看提示二，最後參考摺疊區的解答方向，但不要直接複製 Natas 密碼。

[← 上一課：Lesson 17 Cookie / Session](unit3-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 19 用 curl 手動發 HTTP 請求 →](unit4-lesson1.html)
