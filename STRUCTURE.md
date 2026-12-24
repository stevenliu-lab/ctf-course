---
layout: page
title: "課程結構：入門 / 基礎 / 中階 / 進階 / 專家"
---

入門篇之外，四套難度，每套六大類（Web、Reverse、Pwn、Crypto、Forensics、Misc）各一面，
每一套都是完整結構：讀完一套，該難度該類別的東西都齊了，不用跳套找。

代號規則：類別字母 + 三位數字。R=Reverse、W=Web、P=Pwn、C=Crypto、
F=Forensics、M=Misc；百位數是套：1=中階、2=進階、3=專家
（基礎套照舊用 Lesson 編號），後兩位是課號。
例：R101 = 中階 Reverse 第 1 課，R121 = 中階 Reverse 第 21 課
（PyInstaller 解包），R201 = 進階 Reverse 第 1 課，R301 = 專家 Reverse 第 1 課。

## 入門篇（已完成，16 課）

完整教 Linux 入門，一條龍服務 Arch 用戶，日常操作為主力、安裝簡要。
[入門篇目錄](tracks/intro.html)

- 終端機與檔案操作、find/grep、權限 sudo、nano/vim
- pacman、AUR/Flatpak/pip、systemctl/journalctl、磁碟掛載
- 網路 ssh、Tailscale、KDE 桌面日常、程序管理、壓縮備份
- Arch 安裝概覽、GRUB 雙系統、出事自救 chroot

## 基礎套（已完成，56 課）

程度對照：picoCTF Easy、eJPT / Security+ 入門程度。
[課程目錄](index.html)

- 網路怎麼通（Lesson 1-5）、Linux 指令補完（6-14，Bandit 0-33）
- Web 怎麼運作（15-18）、工具實作（19-21）、Web 攻擊入門（22-26）、
  Natas 進階（27-29）
- [Reverse 入門（Lesson 30-36）](advanced/reverse-r0.html)
- Pwn 基礎（37-42）、Crypto 基礎（43-47）
- Forensics 基礎（48-52）、Misc 基礎（53-56）

## 中階套（Reverse 已完成，其他類規劃中）

程度對照：picoCTF Medium、OSCP 入門 / eCPPT 程度。
官方對照：SANS FOR610（Reverse）、PortSwigger Academy 進階（Web）。

- [Reverse：R101-R134](advanced/reverse-r1.html)（34 課：組合語言 →
  靜態/動態分析 → 加殼混淆 → Windows → Android → 綜合實戰 →
  惡意文件與腳本 → IOC 與行為監控）
- Web（W1xx，規劃中）：邏輯漏洞、繞 WAF、漏洞鏈、SSRF/XXE/反序列化深入
- Pwn（P1xx，規劃中）：ret2libc 完整實作、shellcode 手寫、heap 入門
- Crypto（C1xx，規劃中）：RSA 攻擊實作、ECC 基礎、padding oracle 實作
- Forensics（F1xx，規劃中）：記憶體鑑識實作、封包進階、檔案系統鑑識
- Misc（M1xx，規劃中）：OSINT 進階、jail 逃逸實作

## 進階套（Reverse 已完成，其他類規劃中）

程度對照：picoCTF Hard、OSED / OSEE 程度。

- [Reverse：R201-R221](advanced/reverse-r2.html)（21 課：kernel/driver、韌體與
  IoT、反作弊與 DRM、VMProtect 深入、其他平台、漏洞挖掘、連網驗證實戰）
- Web（W2xx，規劃中）：瀏覽器漏洞概念、HTTP 走私、快取投毒、供應鏈攻擊
- Pwn（P2xx，規劃中）：heap 漏洞全套、kernel pwn、瀏覽器 JIT 漏洞概念
- Crypto（C2xx，規劃中）：格攻擊、側信道、零知識證明概念
- Forensics（F2xx，規劃中）：進階記憶體鑑識、反鑑識對策、雲端鑑識
- Misc（M2xx，規劃中）：硬體雜題、無線電與 SDR 概念

## 專家套（更之後）

程度對照：研究級，SANS 進階課以上。

- [Reverse：R301-R312](advanced/reverse-r3.html)（0day 挖掘與 fuzzing、
  瀏覽器與作業系統漏洞研究、硬體攻擊、寫工具與發表）
- 其他類別專家套之後再排

---

[回課程目錄](index.html)
