---
layout: page
title: "Lesson 17：Cookie / Session（Natas 4-7）"
---


### 1. 概念講解

結論先講：Cookie 是伺服器發給瀏覽器的一小段文字標籤，瀏覽器後續發送請求時會自動把這段標籤帶回給伺服器；Session 則是伺服器自己記下來的使用者狀態，兩者通常透過一個「Session ID」來配對。簡單來說，Cookie 放在瀏覽器，Session 放在伺服器，Cookie 裡通常只記一個 Session ID，伺服器拿到這個 ID 之後才知道你是誰。

生活例子：想像你去便利商店買東西，店員不認識你，於是給你一張號碼牌，號碼牌上只有一串數字，這張號碼牌就是 Cookie。你離開商店後，號碼牌留在你手上；下次你回到同一家便利商店，拿出號碼牌給店員看，店員就根據號碼去查後面的記事本，記事本上記錄了你上次買了什麼、餘額還剩多少，這本記事本就是伺服器端的 Session。如果沒有這張號碼牌，店員每次都會當你是第一次來的陌生人，你每次買東西都要重新介紹自己，購物紀錄也無法串起來。

為什麼要這樣設計？因為 HTTP 協定本身是「無狀態」的，這意味著伺服器處理每個請求時都當作全新的客戶端，不會記得你剛才做過什麼。如果沒有 Cookie / Session 機制，每次換頁都要重新輸入帳號密碼、購物車清空、使用者偏好設定遺失，網站完全無法知道誰在操作，使用體驗會非常差。Cookie / Session 就像是給無狀態的 HTTP 穿上記憶裝置，讓伺服器能辨認回來的使用者，維持連續的對話狀態。

Cookie 與 Session 的配合方式：伺服器先生成一個 Session ID，把它寫進 Set-Cookie 回應頭發給瀏覽器；瀏覽器收到後會自動儲存這個 Cookie；瀏覽器下次向同一個網站發送請求時，會在 Cookie 回應頭裡自動帶回這個 Session ID；伺服器收到請求後，根據 Session ID 在伺服器端 Session 儲存區找到對應的使用者資料，就知道你的身份了。

常見誤解：很多人以為 Cookie 儲存在伺服器，其實 Cookie 是存在瀏覽器端的文字檔案；另一個誤解是認為 Session 資料也存在 Cookie 裡，實際上 Session 主要存在伺服器，Cookie 通常只帶一個 Session ID，敏感資料（如密碼、個人資料）不應放在 Cookie。還有一種誤解是認為只要有 Cookie 就能免登入，但現代網站通常會對 Cookie 做簽名或加密，隨意修改 Cookie 值可能會被伺服器偵測到並拒絕請求。

跟 CTF 的關係：在 Natas 4-7 等 Web CTF 關卡中，很多弱點來自「伺服器過度信任客戶端送來的資訊」，例如改 Cookie 值、改 Referer 或 User-Agent header，就可能繞過檢查取得下一關。理解 Cookie / Session 如何運作，才能找出這些「信任客戶端」的典型弱點，例如偽造已登入的 Cookie、偽造來源頁面、偽造瀏覽器類型，進而繞過伺服器的驗證邏輯。

另外，有些人會以為改 Cookie 就能直接取得 flag，但現代網站通常會對 Cookie 做簽名或加密，隨意修改可能會被伺服器偵測到，這也是 Natas 關卡要你練習的地方。在 CTF 中，觀察瀏覽器開發人員工具（F12）的 Request Header 與 Cookie，並用 curl 工具逐一修改這些值，是找出這類漏洞的基本技巧。


### 2. 指令範例（Arch Linux）

```bash
curl -b "loggedin=1" https://example.com
```
這條指令把 Cookie 值 loggedin=1 帶入請求，模擬已登入的使用者身份，讓伺服器以為你已經通過驗證。

```bash
curl -c cookies.txt -b cookies.txt https://example.com
```
這條指令先把伺服器回傳的 Cookie 儲存到 cookies.txt 檔案，再把該檔案中的 Cookie 帶入後續請求，維持同一個 Session 狀態。

```bash
curl -H "Referer: http://natas5.example.com" https://example.com
```
這條指令自訂 Referer header，偽裝成從指定頁面連過來，用來繞過檢查來源頁面的限制。

```bash
curl -H "User-Agent: hacker-browser" https://example.com
```
這條指令自訂 User-Agent header，偽裝成特定瀏覽器，用來繞過檢查瀏覽器類型的限制。

```bash
curl -v https://example.com
```
這條指令以詳細模式發送請求，讓你看到完整的 Request Header 與 Response Header，包含伺服器回傳的 Set-Cookie 與瀏覽器發送的 Cookie。


### 3. 講義後作業

概念驗證題：

Q1. Cookie 的主要用途是什麼？
A. 加密網頁內容　B. 讓伺服器記住使用者身份　C. 壓縮傳輸資料　D. 防止駭客攻擊

Q2. HTTP 為什麼被稱為「無狀態」？

Natas 關卡挑戰：

完成 Natas 4 到 Natas 7，練習修改 Referer header、User-Agent、Cookie 值，以及嘗試檔案包含（LFI），取得下一關密碼。

> 延後註記：某些 Natas 關卡先不用做，等 Lesson 9 再做。


### 4. 分級提示與參考作答

提示一（基礎概念）：Q1 的答案應該圍繞「伺服器如何記住使用者身份」；Q2 的答案應該說明 HTTP 每次請求都是獨立的，不會預設記得之前的互動，需要靠 Cookie / Session 輔助。

提示二（指令操作）：如果想測試修改 Cookie 的效果，可以用 curl -b 帶入自訂的 Cookie 值；如果想觀察伺服器回傳什麼 Cookie，可以用 curl -v 查看完整的 Response Header；如果想維持 Session，可以用 -c 與 -b 同時指定同一個 Cookie 檔案。

提示三（Natas 關卡方向）：Natas 4 檢查 Referer，Natas 5 檢查 User-Agent，Natas 6 檢查 Cookie，Natas 7 涉及檔案包含（LFI），嘗試透過 URL 參數讀取不該讀取的系統檔案（僅作路徑範例，不代表實際答案）。

<details><summary>參考解答（點擊展開，不含 Natas 密碼）</summary>
Q1 答案：B。Cookie 讓伺服器能在無狀態的 HTTP 上辨認並記住使用者身份。
Q2 答案：伺服器每次處理請求都獨立，不會預設記得之前與同一瀏覽器的互動，需靠 Cookie / Session 輔助維持狀態。
Natas 提示：本處不寫出 Natas 密碼。若卡住，先用瀏覽器開發人員工具（F12）查看 Request Header 與 Cookie，再用 curl -H / -b 逐一嘗試修改；LFI 關卡嘗試將 URL 參數指向系統敏感路徑。
</details>


### 5. 完成勾選框

- [ ] 完成概念驗證題 Q1、Q2
- [ ] 在 Arch Linux 上執行各指令範例，並觀察輸出結果
- [ ] 閱讀分級提示，嘗試自行作答
- [ ] Natas 4–7 關卡：先不用做，等 Lesson 9 再進行

---

[← 上一課：Lesson 16 HTTPS/TLS 加密通訊](unit3-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 18 同源政策 Same-Origin Policy →](unit3-lesson4.html)
