---
layout: page
title: "Lesson 24：XSS（PortSwigger lab）"
---


### 1. 概念講解

XSS（Cross-Site Scripting，跨站腳本）是一種網頁安全漏洞，攻擊者將惡意腳本註入到受信任的網頁中，當其他使用者瀏覽該頁面時，腳本就在受害者的瀏覽器裡執行。攻擊者因此能竊取 Cookie、冒充受害者身分、或竄改頁面內容，甚至進一步控制受害者的瀏覽器。

生活例子：XSS 就像在公共留言板上貼了一張「請將你的家門鑰匙交給隔壁王先生」的便條，並假扮成管理員張貼。不 suspect 的讀者看到便條後，真的把鑰匙交出去，便條張貼者就能開門進屋。網頁上的腳本就是那張便條，受害者的瀏覽器就是那位讀者。

為什麼會發生 XSS？根本原因在於網頁把使用者輸入的內容，直接當成可執行的程式碼插回頁面，而沒有先做逸出或驗證。瀏覽器無法分辨這段程式碼是網站本身寫的，還是攻擊者偷偷加進去的，於是就聽命執行。攻擊者不需要入侵伺服器，只需要讓受害者造訪一個被竄改的頁面即可。

常見誤解：很多人以為 XSS 只能彈出 alert 視窗，其實 alert 只是測試用的無害載荷，真正的 XSS 可以竊取 session Cookie、發送偽造請求、記錄按鍵，甚至把受害者導向釣魚網站，危險遠大於一個跳窗。另一個誤解是以為只要關掉 JavaScript 就完全安全，但許多網站在無腳本狀態下無法正常運作，且現代攻擊也不一定仰賴 JavaScript。

跟 CTF 的關係：XSS 是 Web 類 CTF 題目中最常見的考點之一。從 PortSwigger Web Security Academy 到 picoCTF，都有大量 XSS 實驗室，考驗發現注入點、繞過過濾器、構造載荷的能力。掌握 XSS 原理，對攻防側的 Web 漏洞分析都非常重要，也是學習更進階用戶端攻擊的基礎。在防禦側，了解 XSS 也能幫助你寫出更安全的程式，避免自己的專案成為別人的練習題。

### 2. 指令範例（Arch Linux）

使用 curl 發送帶有測試 payload 的 GET 請求（僅示範指令，實際 PortSwigger lab 請在瀏覽器/實驗環境操作）：

```bash
curl 'http://localhost:8080/search?q=<script>alert(1)</script>'
```

這行在看：把一段含有 script 標籤的查詢參數丟給本機伺服器，看網頁會不會把它當成 JavaScript 執行。

使用 curl 並自訂 User-Agent（有時 XSS 能透過標頭觸發）：

```bash
curl -A '<img src=x onerror=alert(1)>' 'http://localhost:8080/page'
```

這行在看：偽裝瀏覽器識別字串，同時把一個帶 onerror 的 img 標籤當作 User-Agent 傳過去，測試標頭位置能否觸發腳本。

檢查本機是否有網頁伺服器在監聽 80 埠（PortSwigger lab 常以本機伺服器運行）：

```bash
ss -tuln | grep ':80'
```

這行在看：列出本機所有開啟的網路埠，過濾出 80 號埠，確認有沒有伺服器在監聽，方便接著測試。

### 3. 講義後作業
**概念驗證題**

1. XSS 的全名是什麼？它的核心危險在哪裡？
2. 儲存型 XSS 與反射型 XSS 的最大差別是什麼？
3. DOM 型 XSS 與前兩者有何不同？
4. 防禦 XSS 的基本原則是什麼？（簡單回答即可）

**對應挑戰（PortSwigger lab）**

- [Reflected XSS into HTML context with nothing encoded](https://portswigger.net/web-security/cross-site-scripting/reflected/lab-html-context-nothing-encoded)（apprentice 級）— 在搜尋欄位觸發 alert。
- Stored XSS（apprentice 級）— 在留言中觸發 alert，題目在 [全部 labs 清單](https://portswigger.net/web-security/all-labs) 搜尋 Stored XSS into HTML context with nothing encoded。
- DOM XSS（apprentice 級）— 題目在 [DOM-based XSS 主題頁](https://portswigger.net/web-security/cross-site-scripting/dom-based)，先做 document.write 那題。
- picoCTF：相關 XSS Web Exploitation 題目。

### 4. 分級提示與參考作答

**提示一**：嘗試在輸入欄位插入 `<script>alert(1)</script>` 或 `<img src=x onerror=alert(1)>`，觀察頁面是否把它當成 HTML 執行，還是原樣顯示為文字。

**提示二**：若直接插入被過濾，可嘗試改變大小寫（如 `<Script>`）、雙重編碼，或使用不同事件處理屬性（如 `onerror`、`onload`）。PortSwigger lab 的目標通常是彈出 alert，完成後會標記 solved。

<details>
<summary>參考作答（點擊展開，不含完整攻擊 payload）</summary>

1. XSS 全名為 Cross-Site Scripting（跨站腳本），核心危險在於惡意腳本在受害者瀏覽器執行，可竊取 Cookie 或冒充受害者。
2. 儲存型 XSS 的腳本寫入伺服器，所有瀏覽該頁面的人都會執行；反射型 XSS 的腳本經由 URL 參數反射回頁面，需受害者點擊特製連結才會觸發。
3. DOM 型 XSS 的腳本完全由瀏覽器端 JavaScript 處理與執行，伺服器回應中不一定包含惡意腳本。
4. 對使用者輸入進行正確的逸出/編碼（output encoding），並對輸入做嚴格驗證，不要直接將不可信資料插入 HTML。
</details>

### 5. 完成勾選框

- [ ] Lesson 24 XSS（PortSwigger lab）已完成

---

[← 上一課：Lesson 23 Session 攻擊](unit5-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 25 越權/IDOR →](unit5-lesson4.html)
