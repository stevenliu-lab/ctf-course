---
layout: page
title: "Lesson 24：XSS（PortSwigger lab）"
---


### 1. 概念講解

XSS（Cross-Site Scripting，跨站腳本）是攻擊者在網頁中註入惡意腳本（通常是 JavaScript），當其他使用者瀏覽該網頁時，腳本就在受害者的瀏覽器裡執行。攻擊者因此能竊取 Cookie、冒充受害者操作，或竄改頁面內容。

生活例子：XSS 就像在公共留言板上貼了一張「請將你的家門鑰匙交給隔壁王先生」的便條，並假扮成管理員張貼。不 suspect 的讀者看到便條後，真的把鑰匙交出去，便條張貼者就能開門進屋。網頁上的腳本就是那張便條，受害者的瀏覽器就是那位讀者。

XSS 主要分類：
- **儲存型 XSS（Stored XSS）**：腳本被儲存在伺服器（如留言、個人檔案），每位瀏覽該頁面的人都會執行。
- **反射型 XSS（Reflected XSS）**：腳本透過 URL 參數傳遞，伺服器將輸出回頁面，攻擊者誘導受害者點擊惡意連結。
- **DOM 型 XSS**：腳本完全在瀏覽器端的 JavaScript 處理中執行，伺服器未必參與。

### 2. 指令範例（Arch Linux）

使用 curl 發送帶有測試 payload 的 GET 請求（僅示範指令，實際 PortSwigger lab 請在瀏覽器/實驗環境操作）：

```bash
curl 'http://localhost:8080/search?q=<script>alert(1)</script>'
```

使用 curl 並自訂 User-Agent（有時 XSS 能透過標頭觸發）：

```bash
curl -A '<img src=x onerror=alert(1)>' 'http://localhost:8080/page'
```

檢查本機是否有網頁伺服器在監聽 80 埠（PortSwigger lab 常以本機伺服器運行）：

```bash
ss -tuln | grep ':80'
```

### 3. 講義後作業
**概念驗證題**

1. XSS 的全名是什麼？它的核心危險在哪裡？
2. 儲存型 XSS 與反射型 XSS 的最大差別是什麼？
3. DOM 型 XSS 與前兩者有何不同？
4. 防禦 XSS 的基本原則是什麼？（簡單回答即可）

**對應挑戰（PortSwigger lab）**

- PortSwigger：Reflected XSS（apprentice 級）— 在搜尋欄位觸發 alert。
- PortSwigger：Stored XSS（apprentice 級）— 在留言或個人檔案中觸發 alert。
- PortSwigger：DOM XSS（apprentice 級）— 透過 URL 片段（#）觸發。
- picoCTF：相關 XSS Web Exploitation 題目。

### 4. 分級提示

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

- [ ] 課 15 XSS（PortSwigger lab）已完成

---

[← 上一課：Lesson 23 Session 攻擊](unit5-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 25 越權/IDOR →](unit5-lesson4.html)
