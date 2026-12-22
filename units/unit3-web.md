---
layout: page
---

# Unit 3：Web 怎麼運作（文字課 + Natas 前段）

## 課程說明
學習 Web 通訊基礎：HTTP、HTTPS/TLS、Cookie/Session 與同源政策，搭配 Natas 0-7 前段關卡實作。

本講義共分 4 課，每課對應一組 Natas 關卡。每課包含：概念講解（生活例子）、Arch Linux 指令範例、作業（概念驗證題 + Natas 關卡挑戰）、分級提示與參考解答（摺疊，不洩漏 Natas 密碼）。

---

## 課表結構（4 課）

| 課 | 概念（一句說明） | 對應 Natas 關卡 |
|----|------------------|-----------------|
| 6 | HTTP 請求與回應包含方法、狀態碼與 header | Natas 0-3 |
| 7 | HTTPS/TLS 在 HTTP 上加密，防止內容被竊聽與竄改 | Natas 0-3 |
| 8 | Cookie / Session 讓伺服器在無狀態的 HTTP 上記住使用者身份 | Natas 4-7 |
| 9 | 同源政策限制網頁跨站存取資源，防止惡意網站竊取資料 | Natas 4-7 |

---

## 對應挑戰（Natas）

- Natas 0-3：資訊外洩——看原始碼、隱藏資源、目錄列表、robots.txt
- Natas 4-7：信任客戶端——改 header、改 cookie、原始碼外洩、檔案包含 LFI

---

# 第 1 課：HTTP 請求與回應（Natas 0-3）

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

# 第 2 課：HTTPS/TLS 加密通訊（Natas 0-3）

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

# 第 3 課：Cookie / Session（Natas 4-7）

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

# 第 4 課：同源政策 Same-Origin Policy（Natas 4-7）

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
