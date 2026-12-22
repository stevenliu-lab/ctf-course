---
layout: page
---

# Unit 5：Web 攻擊入門

## 課程說明

學習常見 Web 攻擊手法：SQL injection、Session 攻擊、XSS、IDOR、SSRF、檔案上傳進階，搭配 Natas 14-21、PortSwigger Web Security Academy 與 picoCTF Web Exploitation 實作。每課皆可在 Arch Linux 終端機上動手驗證，建議搭配對應關卡完成。

---

## 課表與概念（每課一句說明）

| 課 | 概念（一句說明） | 對應挑戰 | 完成 |
|----|------------------|----------|------|
| 13 | SQL injection 透過輸入欄位竄改資料庫查詢，繞過登入或竊取資料 | Natas 14-17 | [ ] |
| 14 | Session 攻擊利用可預測的 Session ID 或自訂 session 取得他人權限 | Natas 18-21 | [ ] |
| 15 | XSS 在受害者瀏覽器執行攻擊者註入的腳本 | PortSwigger lab | [ ] |
| 16 | 越權/IDOR 直接存取未經授權的資源識別碼 | PortSwigger lab | [ ] |
| 17 | SSRF 讓伺服器替攻擊者存取內部網路；檔案上傳進階繞過檢查 | PortSwigger lab | [ ] |

## 對應挑戰

- Natas 14-17：SQL injection（繞登入、blind、time-based）
- Natas 18-21：Session 攻擊（可預測 ID、自訂 session）
- PortSwigger Web Security Academy（apprentice 級）：XSS、IDOR、SSRF、檔案上傳
- picoCTF Web Exploitation：相關 Web 攻擊題目

## 文字課資源

- [PortSwigger Web Security Academy](https://portswigger.net/web-security)
- [picoCTF Web Exploitation](https://picoctf.org/)
- [Natas (OverTheWire)](https://overthewire.org/wargames/natas/)

---

## 課 13：SQL injection（Natas 14-17）

### 1. 概念講解

SQL injection（資料庫注入，簡稱 SQLi）是攻擊者在輸入欄位（例如搜尋框、登入框）裡塞入資料庫指令，讓伺服器執行非預期的查詢。結果可能是繞過登入、看走他人資料、甚至刪除資料庫。

生活例子：想像你去飯店前台領房間，櫃檯人員問「你是哪位房客？」。正常情況你回答「我是張三」，人員就給你 301 號房鑰匙。但如果你回答「我是張三 或 所有房客都給我鑰匙」，櫃檯若不仔細檢查，可能真的把每間房的鑰匙都交給你。SQLi 就像這句「或 所有房客都給我鑰匙」的惡意回答，欺騙資料庫執行不該做的動作。

常見類型：
- **錯誤型 SQLi**：伺服器直接顯示資料庫錯誤訊息，攻擊者藉此探測資料庫結構。
- **盲注（Blind SQLi）**：伺服器不顯示錯誤，攻擊者透過頁面是否有細微差別（如登入成功/失敗）來推斷資料。
- **時間盲注（Time-based Blind SQLi）**：讓資料庫延遲一段時間再回應，根據回應速度判斷推測是否正確。

### 2. 指令範例（Arch Linux）

安裝 sqlite3（若尚未安裝），並建立練習資料庫：

```bash
sudo pacman -S sqlite
sqlite3 test.db "CREATE TABLE users (id INTEGER, username TEXT, password TEXT); INSERT INTO users VALUES (1,'alice','pass1'),(2,'bob','pass2');"
```

正常查詢（以用戶名查密碼）：

```bash
sqlite3 test.db "SELECT password FROM users WHERE username='alice';"
```

模擬 SQLi：輸入 `alice' OR '1'='1`，查詢會變成傳回所有密碼：

```bash
sqlite3 test.db "SELECT password FROM users WHERE username='alice' OR '1'='1';"
```

使用 curl 對 Natas 發送 GET 請求並攜帶參數（Natas 14 實際關卡請自行登入後操作，這裡僅示範指令）：

```bash
curl -u 'natas14:<你的 Natas 14 密碼>' 'http://natas14.natas.labs.overthewire.org/index.php?username=test'
```

### 3. 講義後作業

**概念驗證題**

1. SQL injection 是什麼？用一句話說明。
2. 錯誤型 SQLi 與盲注（Blind SQLi）最大的差別是什麼？
3. 時間盲注（Time-based Blind SQLi）靠什麼來判斷推測是否正確？
4. 在 Arch Linux 上，哪個指令可以操作 SQLite 資料庫？（需先安裝 `sqlite` 套件）

**對應挑戰（Natas 14-17）**

- Natas 14：透過搜尋欄位嘗試 SQL injection，繞過登入取得下一關密碼。
- Natas 15：盲注練習，頁面不直接顯示資料，需根據回應差異推斷。
- Natas 16：時間盲注，利用資料庫延遲回應來確認猜測。
- Natas 17：綜合 SQLi 與其他 Web 概念的關卡。

### 4. 分級提示

**提示一**：SQLi 的核心在於「閉合前面的引號，再加入 OR 條件」，讓原本查詢單一資料的語句變成「永遠為真」的條件，從而取得更多資料。

**提示二**：盲注時頁面不直接顯示資料，但會有「成功/失敗」兩種不同回應；時間盲注則讓資料庫睡幾秒鐘，若回應變慢就代表猜測正確。Arch 可用 `curl -w '%{time_total}'` 觀察請求耗時。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊 payload）</summary>

1. SQL injection 是攻擊者在輸入欄位插入資料庫指令，欺騙伺服器執行非預期的 SQL 查詢，進而繞過登入或竊取資料。
2. 錯誤型 SQLi 會直接顯示資料庫錯誤訊息，方便攻擊者探測結構；盲注不顯示錯誤，攻擊者需從頁面回應的有無、成功與否等細微差別推斷資料。
3. 時間盲注讓資料庫執行會延遲的操作（例如 SLEEP），若伺服器回應變慢，代表條件成立，猜測正確。
4. `sqlite3`（需先以 `sudo pacman -S sqlite` 安裝）。
</details>

### 5. 完成勾選框

- [ ] 課 13 SQL injection（Natas 14-17）已完成

---

## 課 14：Session 攻擊（Natas 18-21）

### 1. 概念講解

Session（會話）是伺服器用來記住「你是誰」的機制。你登入後，伺服器會發給瀏覽器一個 Session ID（通常存在 Cookie 裡），之後每次請求都帶上這個 ID，伺服器就知道你是哪個使用者，不用每次都重新輸入密碼。

生活例子：Session ID 就像「手環」。你進遊樂園買票後，工作人員戴上一個印有號碼的手環在你手腕上，之後玩每個設備都只需出示手環，不需要再出票。如果攻擊者能猜到或偷走你的手環號碼，他就可以冒充你玩設備。

Session 攻擊常見情境：
- **可預測的 Session ID**：ID 是依時間或簡單規則產生，攻擊者能猜出別人的 ID。
- **自訂 session**：伺服器信任客戶端傳來的 session 名稱，攻擊者可改成自己的值來取得更高權限。
- **Session 固定**：攻擊者預先設定好一個 session ID，誘導受害者登入，之後攻擊者用同一個 ID 進入受害者的已登入狀態。

### 2. 指令範例（Arch Linux）

使用 curl 發送請求並自帶 Cookie（將 `<session_value>` 換成實際值）：

```bash
curl 'http://natas19.natas.labs.overthewire.org/index.php' \
  --cookie 'PHPSESSID=<session_value>'
```

查看 curl 回應中的 Set-Cookie 標頭：

```bash
curl -i 'http://natas18.natas.labs.overthewire.org/index.php'
```

以 Bash 迴圈嘗試多個 session ID（僅做結構示範，實際關卡請自行決定範圍）：

```bash
for i in {1..640}; do
  curl -s --cookie "PHPSESSID=$i" 'http://natas19.natas.labs.overthewire.org/index.php' | grep -q "You are an admin" && echo "找到: $i"
done
```

### 3. 講義後作業

**概念驗證題**

1. Session ID 的作用是什麼？它通常存在哪裡？
2. 什麼是「可預測的 Session ID」？為何危險？
3. 自訂 session（custom session）與一般 session 有什麼不同？
4. 在 Arch Linux 上，用 curl 發送請求時要攜帶 Cookie，應使用哪個參數？

**對應挑戰（Natas 18-21）**

- Natas 18：Session ID 可預測，嘗試尋找 admin 的 session。
- Natas 19：較大範圍的可預測 session ID，需批量嘗試。
- Natas 20：伺服器依賴客戶端傳來的 session 名稱，可嘗試自訂 session。
- Natas 21：綜合 session 與其他 Web 概念的關卡。

### 4. 分級提示

**提示一**：Natas 18-19 的 session ID 長度較短且依規則產生，可透過批量嘗試發現 admin 的 session；Natas 20 則需觀察伺服器如何產生 session 名稱，是否可由客戶端控制。

**提示二**：`curl --cookie` 可攜帶 Cookie 發送請求；`curl -i` 可顯示回應標頭（含 Set-Cookie）；搭配 Bash `for` 迴圈可批量嘗試多個 session ID（請注意不要對非本練習目標的伺服器進行大量請求）。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊 payload）</summary>

1. Session ID 用來讓伺服器記住使用者身份，通常儲存在瀏覽器的 Cookie 裡，每次請求都帶回伺服器。
2. 可預測的 Session ID 是指 ID 依時間、序號或簡單規則產生，攻擊者能猜出別人的 ID，進而冒充該使用者。
3. 一般 session 由伺服器產生並發給客戶端；自訂 session 則是伺服器信任客戶端傳來的 session 名稱，若未驗證，攻擊者可自行指定 session 以取得權限。
4. `curl --cookie '名稱=值'`（或 `-b` 簡寫）。
</details>

### 5. 完成勾選框

- [ ] 課 14 Session 攻擊（Natas 18-21）已完成

---

## 課 15：XSS（PortSwigger lab）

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

## 課 16：越權/IDOR（PortSwigger lab）

### 1. 概念講解

IDOR（Insecure Direct Object Reference，不安全的直接物件參照）是一種越權漏洞。網頁依據 URL 參數中的 ID 直接顯示資料，卻沒有檢查目前使用者是否有權限看該 ID 對應的資料。攻擊者改掉 ID 就能看走他人的資料。

生活例子：IDOR 就像飯店房間門上貼著房號，但門沒鎖。你住 301 號，發現隔壁 302 號的門也沒鎖，直接推開就能進去看別人的行李。伺服器只依據你給的房號（ID）給你房間，不確認你是不是該房間的房客。

常見場景：
- 瀏覽自己的訂單：`/orders?id=1001`，改成 `id=1002` 就看到別人的訂單。
- 看自己的個人檔案：`/profile?user_id=50`，改成 `user_id=51` 就看到別人的資料。
- 修改自己的貼文：`/edit-post?id=77`，改成其他人貼文的 id 就能竄改。

### 2. 指令範例（Arch Linux）

使用 curl 存取不同的資源 ID（僅示範，實際 PortSwigger lab 請在實驗環境操作）：

```bash
curl 'http://localhost:8080/account?id=1001'
curl 'http://localhost:8080/account?id=1002'
```

攜帶 Cookie 存取（模擬登入狀態）：

```bash
curl --cookie 'session=abc123' 'http://localhost:8080/account?id=1001'
```

比對兩個回應是否不同（用 diff 查看內容差異）：

```bash
curl -s 'http://localhost:8080/account?id=1001' > resp1.txt
curl -s 'http://localhost:8080/account?id=1002' > resp2.txt
diff resp1.txt resp2.txt
```

### 3. 講義後作業

**概念驗證題**

1. IDOR 的全名是什麼？它屬於哪種類型的漏洞？
2. 為什麼「只依賴 URL 參數中的 ID」會造成越權？
3. 舉一個生活中類似 IDOR 的例子。
4. 防禦 IDOR 的基本做法是什麼？

**對應挑戰（PortSwigger lab）**

- PortSwigger：IDOR（Insecure Direct Object Reference，apprentice 級）— 透過修改 ID 存取他人資源。
- picoCTF：相關越權/IDOR Web Exploitation 題目。

### 4. 分級提示

**提示一**：觀察請求 URL 中是否有數字 ID（如 `id=123`），嘗試將數字改小或改大，看看是否能看到本不該屬於你的資料。

**提示二**：若伺服器回應內容隨 ID 改變，且沒有驗證你是該資源的擁有者，即可能存在 IDOR。搭配 Cookie 一起測試，確認是在已登入狀態下發生的越權。

<details>
<summary>參考作答（點擊展開，不含完整攻擊 payload）</summary>

1. IDOR 全名為 Insecure Direct Object Reference（不安全的直接物件參照），屬於越權（Broken Access Control）漏洞。
2. 因為伺服器只依據參數中的 ID 直接取得資料，沒有確認請求者是該資源的合法擁有者，攻擊者改掉 ID 就能存取他人資料。
3. 飯店房間門沒鎖，憑房號就能進房，類似只憑 ID 就給資料的做法。
4. 伺服器應在每次請求時驗證使用者是否有權限存取該 ID 對應的資源（伺服器端授權檢查），而不能只信任客戶端傳來的 ID。
</details>

### 5. 完成勾選框

- [ ] 課 16 越權/IDOR（PortSwigger lab）已完成

---

## 課 17：SSRF、檔案上傳進階（PortSwigger lab）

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
