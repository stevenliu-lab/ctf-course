---
layout: track
title: "基礎階段"
---

基礎套共 56 課，程度對照 picoCTF Easy、eJPT / Security+ 入門。第一次接觸資安、或只學過一點程式，從這裡開始，照 Lesson 1 順序讀下去就好，不用跳課。

## 會學到什麼

先補網路與 Linux 地基，再進 Web 怎麼運作與攻擊入門，最後六大類各走一輪入門：Reverse、Pwn、Crypto、Forensics、Misc 都摸得到，讀完就知道自己對哪一類最有興趣。

<details class="unit-group track-group">
<summary><span>課程地圖</span><span class="course-group-meta">10 項</span></summary>
<ul>
<li>網路怎麼通：Lesson 1-5（IP、子網路、DNS、TCP/UDP、Port）</li>
<li>Linux 指令補完：Lesson 6-14（配 Bandit 0-33 實戰）</li>
<li>Web 怎麼運作：Lesson 15-18（HTTP、HTTPS、Cookie/Session、同源政策）</li>
<li>工具實作：Lesson 19-21（curl、開發者工具、Burp Suite）</li>
<li>Web 攻擊入門：Lesson 22-29（SQL injection、XSS、SSRF、Natas 進階）</li>
<li>Reverse 入門：Lesson 30-36</li>
<li>Pwn 基礎：Lesson 37-42</li>
<li>Crypto 基礎：Lesson 43-47</li>
<li>Forensics 基礎：Lesson 48-52</li>
<li>Misc 基礎：Lesson 53-56</li>
</ul></details>

## 怎麼開始

從 [Lesson 1](../lessons/unit1-lesson1.html) 開始，每課讀完做講義後作業、勾選完成。Bandit 密碼記在自己的私人筆記，不要公開。基礎讀完後，挑一個類別進中階；目前中階先完整的是 [Reverse R101-R134](../advanced/reverse-r1.html)。

<details class="unit-group track-group">
<summary><span>全部課程</span><span class="course-group-meta">56 課 · 11 個單元</span></summary>
<div style="padding:12px 12px 4px">
<details class="unit-group track-group">
<summary><span>第一單元：網路怎麼通</span><span class="course-group-meta">5 課</span></summary>
<ul>
<li><a href="../lessons/unit1-lesson1.html">Lesson 1：IP 位址（私有/公開、192.168）</a></li>
<li><a href="../lessons/unit1-lesson2.html">Lesson 2：子網路 /24 與 DNS（同網段判斷、網址轉 IP）</a></li>
<li><a href="../lessons/unit1-lesson3.html">Lesson 3：TCP vs UDP（三次握手、可靠 vs 快速）</a></li>
<li><a href="../lessons/unit1-lesson4.html">Lesson 4：Port（22/53/80/443 對照）</a></li>
<li><a href="../lessons/unit1-lesson5.html">Lesson 5：綜合實作（串起 IP/子網路/DNS/TCP-UDP/Port，nmap 掃 port 與 Bandit 13-17）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第二單元：Linux 指令補完</span><span class="course-group-meta">9 課</span></summary>
<ul>
<li><a href="../lessons/unit2-lesson1.html">Lesson 6：特殊檔名與隱藏檔（Bandit 0-4）</a></li>
<li><a href="../lessons/unit2-lesson2.html">Lesson 7：尋找檔案與判斷類型（Bandit 4-7）</a></li>
<li><a href="../lessons/unit2-lesson3.html">Lesson 8：文字處理與編碼（Bandit 7-13）</a></li>
<li><a href="../lessons/unit2-lesson4.html">Lesson 9：SSH 金鑰與網路基礎（Bandit 13-17）</a></li>
<li><a href="../lessons/unit2-lesson5.html">Lesson 10：比較差異、提權與監聽（Bandit 17-21）</a></li>
<li><a href="../lessons/unit2-lesson6.html">Lesson 11：排程任務、腳本與 PIN 爆破（Bandit 21-25）</a></li>
<li><a href="../lessons/unit2-lesson7.html">Lesson 12：逃脫受限 shell（Bandit 25-27）</a></li>
<li><a href="../lessons/unit2-lesson8.html">Lesson 13：Git 基礎操作（Bandit 27-32）</a></li>
<li><a href="../lessons/unit2-lesson9.html">Lesson 14：shell escape 脫出受限環境（Bandit 32-33）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第三單元：Web 怎麼運作</span><span class="course-group-meta">4 課</span></summary>
<ul>
<li><a href="../lessons/unit3-lesson1.html">Lesson 15：HTTP 請求與回應（Natas 0-1）</a></li>
<li><a href="../lessons/unit3-lesson2.html">Lesson 16：HTTPS/TLS 加密通訊（Natas 2-3）</a></li>
<li><a href="../lessons/unit3-lesson3.html">Lesson 17：Cookie / Session（Natas 4-5）</a></li>
<li><a href="../lessons/unit3-lesson4.html">Lesson 18：同源政策 Same-Origin Policy（Natas 6-7）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第四單元：工具實作</span><span class="course-group-meta">3 課</span></summary>
<ul>
<li><a href="../lessons/unit4-lesson1.html">Lesson 19：用 curl 手動發 HTTP 請求</a></li>
<li><a href="../lessons/unit4-lesson2.html">Lesson 20：瀏覽器開發者工具看流量</a></li>
<li><a href="../lessons/unit4-lesson3.html">Lesson 21：Burp Suite 攔截與修改請求</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第五單元：Web 攻擊入門</span><span class="course-group-meta">5 課</span></summary>
<ul>
<li><a href="../lessons/unit5-lesson1.html">Lesson 22：SQL injection（Natas 14-17）</a></li>
<li><a href="../lessons/unit5-lesson2.html">Lesson 23：Session 攻擊（Natas 18-21）</a></li>
<li><a href="../lessons/unit5-lesson3.html">Lesson 24：XSS（PortSwigger lab）</a></li>
<li><a href="../lessons/unit5-lesson4.html">Lesson 25：越權/IDOR（PortSwigger lab）</a></li>
<li><a href="../lessons/unit5-lesson5.html">Lesson 26：SSRF、檔案上傳進階（PortSwigger lab）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第六單元：進階</span><span class="course-group-meta">3 課</span></summary>
<ul>
<li><a href="../lessons/unit6-lesson1.html">Lesson 27：Natas 22-25（PHP 行為）</a></li>
<li><a href="../lessons/unit6-lesson2.html">Lesson 28：Natas 26-28（反序列化）</a></li>
<li><a href="../lessons/unit6-lesson3.html">Lesson 29：Natas 29-33（Perl / PHP 內部）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第七單元：逆向工程入門</span><span class="course-group-meta">7 課</span></summary>
<ul>
<li><a href="../lessons/unit7-lesson1.html">Lesson 30：程式怎麼跑的（CPU、暫存器、記憶體、stack/heap）</a></li>
<li><a href="../lessons/unit7-lesson2.html">Lesson 31：組合語言入門（mov、cmp、jmp、call）</a></li>
<li><a href="../lessons/unit7-lesson3.html">Lesson 32：ELF / PE 檔案結構（file、strings、objdump）</a></li>
<li><a href="../lessons/unit7-lesson4.html">Lesson 33：Ghidra 靜態分析（反編譯、找 main、追字串）</a></li>
<li><a href="../lessons/unit7-lesson5.html">Lesson 34：動態分析（gdb 下斷點、改暫存器）</a></li>
<li><a href="../lessons/unit7-lesson6.html">Lesson 35：crackme 練習（找密碼比對、patch 跳轉）</a></li>
<li><a href="../lessons/unit7-lesson7.html">Lesson 36：加密 exe 實戰（連網驗證怎麼看）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第八單元：Pwn 基礎</span><span class="course-group-meta">6 課</span></summary>
<ul>
<li><a href="../lessons/unit8-lesson1.html">Lesson 37：Pwn 是什麼（記憶體漏洞、pwntools 環境）</a></li>
<li><a href="../lessons/unit8-lesson2.html">Lesson 38：Stack 與 return address（函式呼叫怎麼存返回位置）</a></li>
<li><a href="../lessons/unit8-lesson3.html">Lesson 39：Buffer overflow 入門（ret2win 實作）</a></li>
<li><a href="../lessons/unit8-lesson4.html">Lesson 40：保護機制（canary、NX、PIE、ASLR、RELRO）</a></li>
<li><a href="../lessons/unit8-lesson5.html">Lesson 41：Format string 漏洞（%x 洩漏、%n 寫入）</a></li>
<li><a href="../lessons/unit8-lesson6.html">Lesson 42：ROP 入門（gadget、ret2libc 概念）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第九單元：Crypto 基礎</span><span class="course-group-meta">5 課</span></summary>
<ul>
<li><a href="../lessons/unit9-lesson1.html">Lesson 43：編碼不是加密（Base64、hex、ROT13）</a></li>
<li><a href="../lessons/unit9-lesson2.html">Lesson 44：古典密碼與 XOR（Caesar、Vigenère、單字節 XOR 爆破）</a></li>
<li><a href="../lessons/unit9-lesson3.html">Lesson 45：Hash 與密碼爆破（MD5/SHA、john、hashcat 概念）</a></li>
<li><a href="../lessons/unit9-lesson4.html">Lesson 46：RSA 基礎（質數、模運算、小 e 攻擊概念）</a></li>
<li><a href="../lessons/unit9-lesson5.html">Lesson 47：對稱加密與模式弱點（AES、ECB 洩漏、padding oracle 概念）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第十單元：Forensics 基礎</span><span class="course-group-meta">5 課</span></summary>
<ul>
<li><a href="../lessons/unit10-lesson1.html">Lesson 48：檔案鑑識入門（file、strings、exiftool、binwalk）</a></li>
<li><a href="../lessons/unit10-lesson2.html">Lesson 49：圖片隱寫（LSB、steghide、zsteg）</a></li>
<li><a href="../lessons/unit10-lesson3.html">Lesson 50：封包分析（Wireshark、tshark、追蹤串流）</a></li>
<li><a href="../lessons/unit10-lesson4.html">Lesson 51：Log 分析（找異常登入、時間線）</a></li>
<li><a href="../lessons/unit10-lesson5.html">Lesson 52：記憶體與磁碟鑑識概念（Volatility 入門）</a></li>
</ul></details>
<details class="unit-group track-group">
<summary><span>第十一單元：Misc 基礎</span><span class="course-group-meta">4 課</span></summary>
<ul>
<li><a href="../lessons/unit11-lesson1.html">Lesson 53：OSINT 基礎（公開資訊搜集、圖片定位概念）</a></li>
<li><a href="../lessons/unit11-lesson2.html">Lesson 54：資料格式雜題（QR code、JSON、條碼、音訊頻譜）</a></li>
<li><a href="../lessons/unit11-lesson3.html">Lesson 55：Python 腳本解雜題（自動化處理、連線互動）</a></li>
<li><a href="../lessons/unit11-lesson4.html">Lesson 56：Jail 逃逸概念（Python jail、受限環境繞過）</a></li>
</ul></details>
</div></details>

---

[回課程目錄](../index.html) | [課程結構](../STRUCTURE.html)
