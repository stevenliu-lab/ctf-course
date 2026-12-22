---
layout: page
title: "Lesson 9：SSH 金鑰與網路基礎（Bandit 13-17）"
---


## 概念講解
SSH 像是一把「電子門鎖鑰匙」，安全遠端登入另一台電腦。`-i` 指定使用哪把私密金鑰（像挑對應的實體鑰匙）。`nc`（netcat）像是一支「電話」，連到遠端電腦的某個埠號傳訊息。`nmap` 像是「門牌掃描器」，檢查一台電腦開了哪些埠號。TLS/SSL 把通訊內容加密，像封好信封防止竊聽。

## Arch Linux 指令範例
```bash
ssh -i private_key user@host
ssh-keygen -t ed25519
nc host port
nmap host
openssl s_client -connect host:port
```

## 作業

### 概念驗證題
Q1. `ssh -i` 的 `-i` 代表什麼？
A. ignore　B. identity（指定私密金鑰檔案）　C. install　D. input

Q2. `nmap` 的主要用途是什麼？

### Bandit 關卡挑戰
完成 Bandit 13 到 Bandit 17，練習 `ssh -i` 登入、`nc` 與伺服器溝通、掃描埠號與 TLS 連線。

## 分級提示
提示一：`-i` 是 identity 的縮寫，指定要用哪一把私密金鑰進行 SSH 認證。
提示二：`nmap` 掃描開放埠號；`nc` 可連到特定埠發送/接收訊息；`openssl s_client` 用於 TLS 加密連線。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。`-i` 指定身分識別檔案（私密金鑰路徑）。
Q2 答案：掃描網路主機開放的埠號與服務。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，先用 `nmap` 確認開放埠，再用 `nc` 或 `openssl s_client` 連線，必要時搭配 `ssh -i` 使用指定金鑰登入。
</details>

---

[← 上一課：Lesson 8 文字處理與編碼](unit2-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 10 比較差異、提權與監聽 →](unit2-lesson5.html)
