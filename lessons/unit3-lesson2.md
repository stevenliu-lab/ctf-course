---
layout: page
title: "Lesson 16：HTTPS/TLS 加密通訊（Natas 0-3）"
---


## 概念講解

HTTP 是「明信片」，任何人在傳輸途中都能看見內容；HTTPS 是「密封信封」，內容經過 TLS 加密，竊聽者只能看到亂碼，無法竊取密碼或竄改內容。

生活例子：寄明信片時郵差、路過的人都能讀到背面的訊息；寄密封信時只有收件人能打開閱讀，中途的人就算截到信也看不懂。

TLS 的作用有三：加密（內容看不見）、驗證（確認對方是誰）、完整性（內容沒被改）。在瀏覽器網址列看到鎖頭圖示，就是使用 HTTPS。雖然內容加密了，但「你連到哪個網站」的網址本身可能仍被觀察到，這點要注意。

在 CTF 實作時，Natas 本身是用 HTTPS，但概念上我們主要關心 HTTP 的請求結構；了解 HTTPS 只是知道資料在網路上不會被直接明文竊聽。

## Arch Linux 指令範例

```bash
curl -k https://example.com
openssl s_client -connect example.com:443
curl --head https://example.com
```

- `curl -k`：忽略憑證驗證錯誤（測試自簽憑證時常用，實務上不建議關閉驗證）。
- `openssl s_client`：手動建立 TLS 連線，查看憑證資訊與加密細節。
- `curl --head`：只取回應 header，確認伺服器是否支援 HTTPS。

## 作業

### 概念驗證題

Q1. HTTPS 與 HTTP 的主要差別是什麼？
A. HTTPS 速度較快　B. HTTPS 加密傳輸內容　C. HTTPS 不需要網址　D. HTTPS 只能用於銀行網站

Q2. 瀏覽器網址列出現鎖頭圖示，代表什麼？

### Natas 關卡挑戰

繼續完成 Natas 0 到 Natas 3，確認所有關卡皆可透過 HTTPS 存取，並留意請求與回應的 header 資訊。

## 分級提示

提示一：HTTPS 的加密發生在傳輸層，伺服器回傳的網頁內容在瀏覽器裡仍會解密顯示，所以「看原始碼」的技巧跟 HTTP 一樣適用。

提示二：若要檢查 TLS 憑證，可用 `openssl s_client -connect 網域:443`；若只想確認網站是否啟用 HTTPS，用 `curl -I https://網域` 看回應代碼。

<details><summary>參考解答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。HTTPS 在 HTTP 基礎上加上 TLS 加密，防止內容被竊聽與竄改。
Q2 答案：該網站正使用 HTTPS 加密連線，且伺服器憑證經過驗證（出現鎖頭圖示）。
Natas 提示：本處不寫出 Natas 密碼。Natas 0-3 主要考的是「看原始碼與尋找隱藏資源」，與 HTTP/HTTPS 是否加密無關，請專注於 HTML 原始碼與隱藏檔案。
</details>

---

[← 上一課：Lesson 15 HTTP 請求與回應](unit3-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 17 Cookie / Session →](unit3-lesson3.html)
