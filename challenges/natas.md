---
layout: page
---

# Natas 挑戰對照

規則：先自己想，卡住再依序看提示一、提示二。不放密碼、不放完整答案。
入口：natas0.natas.labs.overthewire.org（起始帳號請參考 OverTheWire 官方說明，講義不提供密碼）

| 關卡段 | 概念 | 提示一 | 提示二 |
|---|---|---|---|
| 0-3 | 資訊外洩 | 看原始碼 | robots.txt、目錄列表 |
| 4-7 | 信任客戶端 | header、cookie 都能改 | 原始碼外洩、檔案包含 LFI |
| 8-11 | 編碼與弱加密 | 反編碼順序倒過來 | 命令注入、XOR |
| 12-13 | 檔案上傳 | 信任檔名是漏洞 | 檔案簽章檢查 |
| 14-17 | SQL injection | 先繞登入 | blind、time-based |
| 18-21 | Session 攻擊 | ID 可不可預測 | 自訂 session 內容 |
| 22-33 | PHP 進階 | PHP 行為細節 | 反序列化、Perl/PHP 內部 |
