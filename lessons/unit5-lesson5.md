---
layout: page
title: "Lesson 26：SSRF、檔案上傳進階（PortSwigger lab）"
---


### 1. 概念講解

SSRF（Server-Side Request Forgery，伺服器端請求偽造）是攻擊者誘導伺服器代為發出網路請求，去存取原本只能由內部網路連到的資源，例如伺服器本身、內部資料庫、雲端中繼資料（metadata）等。

生活例子：SSRF 就像你請飯店前台幫你打電話。前台的電話可以撥到飯店內部任何房間、總機，甚至後勤室，而你坐在大廳原本沒辦法直接撥這些內部分機。

如果你對前台謊稱「幫我轉接總經理室」，前台就會幫你撥內部分機，繞過你原本不能碰的限制。這裡的前台就是伺服器，攻擊者藉由伺服器這個「可信任的內部號碼」，繞過防火牆去碰內部系統。

常見誤解：很多人以為 SSRF 就是「發 HTTP 請求」，其實重點不在發不發請求，而在「伺服器代為發送」以及「目標是內部不可直達資源」。

單純從瀏覽器訪問公開網站不是 SSRF；讓伺服器去抓 `http://169.254.169.254` 這種雲端中繼資料，才是典型的 SSRF。

檔案上傳進階：網頁允許使用者上傳圖片，但沒有正確檢查檔案類型或內容。攻擊者可能上傳偽裝成圖片的腳本檔（如 `.php`），或用「雙副檔名」（如 `shell.php.jpg`）繞過只檢查副檔名的檢查，最終讓伺服器執行或存取惡意檔案。

生活例子：檔案上傳就像安檢只看行李標籤，不開箱檢查內容。攻擊者把危險物品包裝成「圖片」標籤帶進去，安檢人員只看到標籤寫「照片」就放行，實際內箱可能是可執行腳本。

常見誤解是「改副檔名為 .jpg 就安全了」，其實伺服器也可能檢查檔案開頭的 magic bytes（檔案簽章），或是上傳後直接當圖片顯示而不執行，所以單純改名不一定繞過，也不是所有上傳漏洞都能直接拿 shell。

CTF 關係：PortSwigger Web Security Academy 的 SSRF 與檔案上傳實驗室，正是模擬這種「讓伺服器幫我做不該做的事」的情境；picoCTF 的 Web Exploitation 題目也常考這兩類。

理解生活例子與常見誤解，能幫助你在 CTF 中快速判斷題目考點，避免走錯方向，也能更好地理解為什麼防禦要從「伺服器端驗證」入手。

### 2. 指令範例（Arch Linux）

使用 curl 讓目標伺服器代為擷取內部網址（僅在實驗環境操作）：

```bash
curl 'http://localhost:8080/fetch?url=http://127.0.0.1/'
```
這條指令請求目標伺服器幫忙抓取一個內部位址，伺服器會代為發出請求並把結果傳回，這就是 SSRF 的基本操作。

使用 curl 以 multipart/form-data 上傳檔案：

```bash
curl -F "file=@/path/to/image.jpg" 'http://localhost:8080/upload'
```
這條指令把本機圖片以表單上傳方式送到目標伺服器，測試檔案上傳功能是否存在。

### 3. 講義後作業

**概念驗證題**

1. SSRF 的全名是什麼？它的核心危險在哪裡？
2. SSRF 與 CSRF 有什麼不同？（簡單回答即可）
3. 檔案上傳漏洞常見的繞過方式有哪些？
4. 防禦 SSRF 的基本做法是什麼？

**對應挑戰（PortSwigger lab）**

- [Basic SSRF against the local server](https://portswigger.net/web-security/ssrf/lab-basic-ssrf-against-localhost)（apprentice 級）— 讓伺服器存取自己的 admin 頁。
- [Remote code execution via web shell upload](https://portswigger.net/web-security/file-upload/lab-file-upload-remote-code-execution-via-web-shell-upload)（apprentice 級）— 上傳 web shell 讀 secret。
- [Web shell upload via Content-Type restriction bypass](https://portswigger.net/web-security/file-upload/lab-file-upload-web-shell-upload-via-content-type-restriction-bypass)（apprentice 級）— 繞過檔案類型檢查。
- picoCTF：相關 SSRF / 檔案上傳 Web Exploitation 題目。

### 4. 分級提示

**提示一**：SSRF 的關鍵在於找到伺服器會代為發出請求的功能（如「擷取網頁圖片」、「檢查連結」），然後將目標網址改成內部位址（如 `http://localhost`、`http://127.0.0.1` 或雲端中繼資料位址）。

**提示二**：檔案上傳繞過常見於只檢查副檔名或 Content-Type，嘗試雙副檔名、改變檔案內容標頭（magic bytes），或上傳偽裝成圖片的腳本，但務必只在實驗環境操作。

<details>
<summary>參考作答（點擊展開，不含完整攻擊 payload）</summary>

1. SSRF 全名為 Server-Side Request Forgery（伺服器端請求偽造），核心危險在於攻擊者能讓伺服器替自己發出請求，存取防火牆內、本應不可直接連到的內部資源。
2. SSRF 是「伺服器端」被利用去發出請求；CSRF 是「受害者瀏覽器端」被利用去向伺服器發出非預期請求，兩者發生的位置與角色不同。
3. 常見繞過包括雙副檔名（如 `.php.jpg`）、偽造 Content-Type、在圖片檔案中嵌入腳本（polyglot）、利用大小寫或多餘副檔名。
4. 防禦 SSRF 應採用允許清單（whitelist）只允許特定網域/埠，禁止存取內部位址（如 127.0.0.1、169.254.169.254），並禁止伺服器回傳內部請求的原始回應。

</details>

### 5. 完成勾選框

- [ ] Lesson 26 SSRF、檔案上傳進階（PortSwigger lab）已完成

---

[← 上一課：Lesson 25 越權/IDOR](unit5-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 27 Natas 22-25（PHP 行為） →](unit6-lesson1.html)
