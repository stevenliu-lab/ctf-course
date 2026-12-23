---
layout: page
title: "課程結構：基礎 / 中階 / 進階 / 專家"
---

四套難度，每套六大類（Web、Reverse、Pwn、Crypto、Forensics、Misc）各一面，
每一套都是完整結構：讀完一套，該難度該類別的東西都齊了，不用跳套找。

代號規則：類別字母 + 三位數字。R=Reverse、W=Web、P=Pwn、C=Crypto、
F=Forensics、M=Misc；百位數是套：1=中階、2=進階、3=專家（基礎套照舊用 Lesson 編號），
後兩位是課號。例：R101 = 中階 Reverse 第 1 課，R121 = 中階 Reverse
第 21 課（PyInstaller 解包），R201 = 進階 Reverse 第 1 課，R301 = 專家 Reverse 第 1 課。

## 基礎套（已完成，56 課）

程度對照：picoCTF Easy、eJPT / Security+ 入門程度。

- 網路怎麼通、Linux 指令補完（Bandit 0-33）
- Web 怎麼運作、工具實作、Web 攻擊入門、Natas 進階
- Reverse 入門（Lesson 30-36）
- Pwn 基礎（37-42）、Crypto 基礎（43-47）
- Forensics 基礎（48-52）、Misc 基礎（53-56）

## 中階套（進行中）

程度對照：picoCTF Medium、OSCP 入門 / eCPPT 程度。
官方對照：SANS FOR610（Reverse）、PortSwigger Academy 進階（Web）。

- Reverse：34 課（組合語言 → 靜態/動態分析 → 加殼混淆 → Windows → Android
  → 惡意文件與腳本 → IOC 與行為監控 → 綜合實戰）
- Web：邏輯漏洞、繞 WAF、漏洞鏈、SSRF/XXE/反序列化深入
- Pwn：ret2libc 完整實作、shellcode 手寫、heap 入門、格式化字串進階
- Crypto：RSA 攻擊實作、ECC 基礎、padding oracle 實作、LFSR
- Forensics：記憶體鑑識實作、封包進階、檔案系統鑑識
- Misc：OSINT 進階、jail 逃逸實作、編碼雜題進階

## 進階套（之後開）

程度對照：picoCTF Hard、OSED / OSEE 程度。

- Reverse：kernel/driver 逆向、韌體與 IoT、反作弊與 DRM、VMProtect 深入
- Web：瀏覽器漏洞概念、HTTP 走私、快取投毒、供應鏈攻擊
- Pwn：heap 漏洞全套、kernel pwn、瀏覽器 JIT 漏洞概念
- Crypto：格攻擊、側信道、零知識證明概念
- Forensics：進階記憶體鑑識、反鑑識對策、雲端鑑識
- Misc：硬體雜題、無線電與 SDR 概念

## 專家套（更之後）

程度對照：研究級，SANS 進階課以上。

- 0day 挖掘與 fuzzing（AFL++/libFuzzer、覆蓋率導向）
- 瀏覽器與作業系統漏洞研究
- 硬體攻擊（晶片、側信道實作）
- 寫自己的工具與發表研究

---

[回課程目錄](index.html)
