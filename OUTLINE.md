# 網路基礎 + Web 安全課程大綱

一套自學型課程的大綱：文字講義配實戰挑戰，學完一課破一關。
規則：不用看影片。每課先讀講義學概念，再配挑戰實作，卡住看分級提示，不直接給答案。

## 第一單元：網路怎麼通（文字課）
1. IP 位址：私有/公開、192.168 是什麼
2. 子網路 /24：同網段判斷
3. DNS：網址變 IP
4. TCP vs UDP：三次握手、可靠 vs 快速
5. Port：22/53/80/443 服務對照
- 文字課：Computer Networks 6 課 https://noalabs.org/computer-networks
- 文字課：Learn Networking 20 課 https://elnouracademy.org/en/networking/

## 第二單元：Linux 指令補完（Bandit）
Bandit 0-4 讀怪檔案（檔名 -、空格、隱藏檔）ls -a/cat
Bandit 4-7 用屬性找檔（可讀/大小/擁有者）file/find
Bandit 7-13 文字處理與編碼（grep/sort/uniq/strings/base64/ROT13/多層壓縮）
Bandit 13-17 SSH 金鑰與網路（ssh -i/nc/TLS/nmap 掃 port）← 對應第一單元 Port/TCP
Bandit 17-21 diff/setuid/開 listener
Bandit 21-25 cron/寫 shell script/爆破 PIN
Bandit 25-27 逃受限 shell
Bandit 27-32 Git（clone/history/branch/tag/push）
Bandit 32-33 shell escape

## 第三單元：Web 怎麼運作（文字課 + Natas 前段）
6. HTTP 請求/回應：方法、狀態碼、header
7. HTTPS/TLS
8. Cookie/Session
9. 同源政策
- 文字課：Web Protocols 60 分鐘 https://educationshop.org/courses/web-protocols-2/
- Natas 0-3 資訊外洩：看原始碼、隱藏資源、目錄列表、robots.txt
- Natas 4-7 信任客戶端：改 header、改 cookie、原始碼外洩、檔案包含 LFI

## 第四單元：工具實作
10. curl 手動發請求
11. 瀏覽器開發者工具看流量
12. Burp Suite 攔截改請求
- Natas 8-11 編碼與弱加密：反編碼、命令注入、XOR
- Natas 12-13 檔案上傳：信任檔名/檔案簽章

## 第五單元：Web 攻擊入門
13. SQL injection（Natas 14-17：繞登入、blind、time-based）
14. Session 攻擊（Natas 18-21：可預測 ID、自訂 session）
15. XSS（PortSwigger lab）
16. 越權/IDOR（PortSwigger lab）
17. SSRF、檔案上傳進階（PortSwigger lab）
- PortSwigger Web Security Academy（免費，apprentice 級先）
- picoCTF Web Exploitation 題

## 第六單元：進階（之後再排）
- Natas 22-25 PHP 行為、26-28 反序列化、29-33 Perl/PHP 內部
- 逆向入門：Ghidra、組合語言基礎（接學校 C++）
- 自備逆向挑戰（找一個加密程式自己破）

## 進度
- [ ] 第一單元
- [ ] Bandit 補完（目前十幾關，確切關卡待確認）
- [ ] 第三單元 + Natas 0-7
- [ ] 第四單元 + Natas 8-13
- [ ] 第五單元
