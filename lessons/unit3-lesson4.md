---
layout: page
title: "Lesson 18：同源政策 Same-Origin Policy（Natas 4-7）"
---


### 1. 概念講解

同源政策（Same-Origin Policy, SOP）是瀏覽器內建的安全機制，核心結論只有一句：瀏覽器只允許網頁與「同一個來源」的資源互動，不同來源的資料預設會被阻擋。

來源的判定依據是三個要素全部相同：協定（http/https）、網域（domain）、埠號（port）。只有這三個都一樣，才算同源；任一個不同，瀏覽器就會把跨站讀取擋下來。

生活例子：就像學校規定，同一個班級的學生可以自由交換筆記，但不同班級的學生不得隨意翻閱別人的筆記本。你的網頁來自 `example.com`，就不能隨意讀取 `other-site.com` 上的內容，防止惡意網站竊取你在其他網站上的登入資料或隱私資訊。

為什麼要有這個機制？如果沒有同源政策，惡意網站就能用 JavaScript 偽裝成你，偷偷讀取你在銀行、電子郵件或社群網站上的私人資料，甚至代表你發出操作。

常見誤解：同源政策不是防火牆，也不是伺服器上的設定，它只限制「瀏覽器內的網頁腳本」，不限制 `curl` 等非瀏覽器工具，也不阻擋伺服器之間的資料傳輸。

跟 CTF 的關係：在 Natas 等 Web 關卡中，同源政策幫助你理解為什麼瀏覽器會阻擋某些跨站請求，而為什麼用 `curl` 就能繞過瀏覽器限制直接測試伺服器，這是 Web 滲透測試的基礎概念之一。

但同源政策並非萬能，伺服器端仍必須自行驗證輸入與身份，不能只靠瀏覽器來保護資料。


### 2. 指令範例

在 Arch Linux 上用以下指令觀察同源與跨源的差別：

```bash
curl https://example.com/page1.html
```
這一條在取得 `example.com` 的網頁內容，顯示 `curl` 可以直接請求任何網域。

```bash
curl https://other-site.com/page2.html
```
這一條在取得 `other-site.com` 的網頁內容，同樣不受同源政策限制。

```bash
python3 -m http.server 8000
```
這一條在本機開啟埠號 8000 的簡易 HTTP 伺服器，用來當作同源測試目標。

```bash
python3 -m http.server 9000
```
這一條在本機開啟埠號 9000 的簡易 HTTP 伺服器，因為埠號不同，跟 8000 視為不同來源。

- `curl` 不受同源政策限制（它不是瀏覽器），所以可直接請求任何網域。
- `python3 -m http.server` 快速開啟本機伺服器，可用來模擬同源與跨源測試（不同埠號 8000 vs 9000 即視為不同來源）。


### 3. 作業

#### 概念驗證題

Q1. 同源政策主要限制什麼？
A. 伺服器之間的資料傳輸　B. 瀏覽器網頁跨來源讀取資源　C. 使用者安裝軟體　D. 網域名稱註冊

Q2. 下列哪組網址被視為「同源」？
A. `http://example.com:80` 與 `https://example.com:80`　B. `http://example.com:80` 與 `http://example.com:8080`　C. `http://example.com` 與 `http://other.com`　D. `http://example.com:80` 與 `http://example.com:80`

#### Natas 關卡挑戰

繼續完成 Natas 4 到 Natas 7，留意某些關卡雖可透過 `curl` 繞過瀏覽器限制，但實際攻擊情境中同源政策仍會阻擋惡意網頁跨站竊取資料。


### 4. 分級提示與參考作答

提示一：同源政策只限制「瀏覽器」內的網頁腳本（如 JavaScript），不限制 `curl` 等非瀏覽器工具；因此用 `curl` 測試時不會遇到同源阻擋。

提示二：判斷同源時要同時比對協定、網域、埠號；任一不同即為跨源，瀏覽器會預設阻擋 `fetch`、`XMLHttpRequest` 等跨來源讀取。

<details><summary>參考解答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。同源政策限制瀏覽器網頁跨來源讀取資源，防止惡意網站竊取其他網站資料。
Q2 答案：D。協定、網域、埠號全部相同才算同源。
Natas 提示：本處不寫出 Natas 密碼。Natas 4-7 主要考「信任客戶端」：修改 header、cookie、嘗試檔案包含；同源政策在此單元主要作為概念認識，實作上可用 `curl` 繞過瀏覽器限制進行測試。
</details>

### 5. 完成勾選框

- [ ] Lesson 15：HTTP 請求與回應（Natas 0-3）
- [ ] Lesson 16：HTTPS/TLS 加密通訊（Natas 0-3）
- [ ] Lesson 17：Cookie / Session（Natas 4-7）
- [ ] Lesson 18：同源政策（Natas 4-7）

---
- [ ] Natas 0　- [ ] Natas 1　- [ ] Natas 2　- [ ] Natas 3
- [ ] Natas 4　- [ ] Natas 5　- [ ] Natas 6　- [ ] Natas 7

---

[← 上一課：Lesson 17 Cookie / Session](unit3-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 19 用 curl 手動發 HTTP 請求 →](unit4-lesson1.html)
