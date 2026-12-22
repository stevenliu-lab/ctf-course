---
layout: page
title: "Lesson 23：Session 攻擊（Natas 18-21）"
---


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

[← 上一課：Lesson 22 SQL injection](unit5-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 24 XSS →](unit5-lesson3.html)
