---
layout: page
title: "Lesson 22：SQL injection（Natas 14-17）"
---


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

[← 上一課：Lesson 21 Burp Suite 攔截與修改請求](unit4-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 23 Session 攻擊 →](unit5-lesson2.html)
