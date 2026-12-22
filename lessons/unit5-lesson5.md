---
layout: page
title: "Lesson 26：SSRF、檔案上傳進階（PortSwigger lab）"
---


### 1. 概念講解

SSRF（Server-Side Request Forgery，伺服器端請求偽造）是攻擊者讓伺服器代為發出網路請求，存取原本應該只能由內部網路存取的資源（例如伺服器本身、內部資料庫、雲端中繼資料）。

生活例子：SSRF 就像你請公司前台幫你打電話。前台電話可以打到公司內部任何分機，甚至總機。如果你騙前台「幫我打給總經理室」，前台就會替你撥內部分機，而你原本不應該能直接撥到總經理室。伺服器就是那位前台，攻擊者藉由它繞過防火牆、存取內部系統。

檔案上傳進階：網頁允許使用者上傳圖片，但沒有正確檢查檔案類型或內容。攻擊者上傳偽裝成圖片的腳本檔（如 `.php`），或是透過「雙副檔名」（如 `shell.php.jpg`)）繞過檢查，最終讓伺服器執行惡意檔案。

### 2. 指令範例（Arch Linux）

使用 curl 發送請求，讓目標伺服器代為存取內部網址（僅示範，實際 PortSwigger lab 請在實驗環境操作）：

```bash
curl 'http://localhost:8080/fetch?url=http://169.254.169.254/latest/meta-data/'
```

使用 curl 上傳檔案（multipart/form-data）：

```bash
curl -F "file=@/path/to/image.jpg" 'http://localhost:8080/upload'
```

### 3. 講義後作業

**概念驗證題**

1. SSRF 的全名是什麼？它的核心危險在哪裡？
2. SSRF 與 CSRF 有什麼不同？（簡單回答即可）
3. 檔案上傳漏洞常見的繞過方式有哪些？
4. 防禦 SSRF 的基本做法是什麼？

**對應挑戰（PortSwigger lab）**

- PortSwigger：SSRF（apprentice 級）— 讓伺服器存取內部資源。
- PortSwigger：檔案上傳進階（apprentice 級）— 繞過檔案類型檢查。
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

- [ ] 課 17 SSRF、檔案上傳進階（PortSwigger lab）已完成

---

## 進度勾選框

- [ ] 課 13 SQL injection（Natas 14-17）
- [ ] 課 14 Session 攻擊（Natas 18-21）
- [ ] 課 15 XSS（PortSwigger lab）
- [ ] 課 16 越權/IDOR（PortSwigger lab）
- [ ] 課 17 SSRF、檔案上傳進階（PortSwigger lab）

---

## 參考資源

- [PortSwigger Web Security Academy](https://portswigger.net/web-security)
- [picoCTF Web Exploitation](https://picoctf.org/)
- [Natas (OverTheWire)](https://overthewire.org/wargames/natas/)
- Arch Linux Wiki：[Web security](https://wiki.archlinux.org/title/Security)

[← 上一課：Lesson 25 越權/IDOR](unit5-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 27 Natas 22-25（PHP 行為） →](unit6-lesson1.html)
