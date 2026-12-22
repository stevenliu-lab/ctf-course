---
layout: page
title: "進階課程：Reverse 逆向工程大綱"
---

基礎課程 Lesson 30-36 的延伸。先看大綱，講義之後逐課補上。

## 前置條件

- 基礎課程第七單元（Lesson 30-36）讀完，作業有真的動手做
- 看得懂基本 x86-64 組合語言，能用 Ghidra 反編譯、gdb 下斷點
- 會寫 Python，會用 pwntools 跟程式互動

## 第一階段：組合語言與呼叫慣例

1. x86-64 暫存器全貌（rax-r15、rip、rsp、rbp、rflags）
2. 常用指令精讀：mov、lea、cmp、test、條件跳轉、call/ret、push/pop
3. System V 呼叫慣例：參數傳遞（rdi、rsi、rdx、rcx、r8、r9）、回傳值、caller/callee-saved
4. Stack frame 完整拆解：區域變數、陣列、結構體在 stack 上的佈局
5. 編譯器最佳化等級（-O0 到 -O3）對反編譯的影響，inline 與迴圈展開
6. ARM64 基礎對照（手機與嵌入式題目常見）

練習：自己寫 C 程式、編譯後用 Ghidra 對照原始碼；crackmes.one 難度 1-2。

## 第二階段：靜態分析進階

7. Ghidra 進階：改型別與結構體、函式簽名、交叉參照（xrefs）、書籤與註解整理
8. 認出常見函式：字串處理、記憶體操作、加密迴圈、查表（S-box）
9. 靜態分析還原演算法：把反編譯的邏輯改寫成 Python 重現
10. 符號執行入門：angr 找輸入路徑、約束求解（z3）解驗證邏輯
11. 虛擬機保護（VMProtect 類）概念：自訂指令集、handler 辨識

練習：crackmes.one 難度 2-3；picoCTF Reverse Engineering 中階題。

## 第三階段：動態分析進階

12. gdb 進階：條件斷點、watchpoint、追蹤腳本（gdb Python）、pwndbg/GEF
13. Patch 與繞過：改跳轉、改回傳值、NOP 掉檢查
14. Frida 動態插樁：hook 函式、改參數與回傳、追蹤加密前後資料
15. strace/ltrace 系統呼叫與函式庫呼叫追蹤
16. 反除錯手法與對策：ptrace 檢查、時間檢查、斷點偵測

練習：自己寫帶反除錯的 crackme 再自己破；Frida hook 自己編譯的程式。

## 第四階段：加殼與混淆

17. 常見殼辨識：UPX、MPRESS、自寫殼的特徵（entropy、section、import 表）
18. 手動脫殼：找 OEP、dump 記憶體、重建 import 表
19. 字串與常數混淆：XOR 解密迴圈、控制流平坦化（ollvm）概念
20. .NET 與 Java 逆向：dnSpy/ILSpy、jadx，IL 與 bytecode 基礎
21. Python 打包程式逆向：PyInstaller 解包、.pyc 反編譯

練習：UPX 加殼的 crackme 脫殼；PyInstaller 打包的小程式還原原始碼。

## 第五階段：Windows 逆向

22. PE 格式深入：section、import/export、TLS callback、資源段
23. Windows API 常用面：檔案、登錄檔、網路、程序建立
24. x64dbg 實作：下 API 斷點、追蹤序號驗證
25. 惡意程式分析概念：靜態指標、行為分析、沙箱觀察（只在隔離環境）

練習：crackmes.one Windows 題；FLARE 歷年挑戰的入門題。

## 第六階段：Android 逆向

26. APK 結構：dex、smali、AndroidManifest、簽章
27. jadx 靜態分析與 apktool 改包重簽
28. Frida 在 Android 上 hook Java 與 native 層
29. Native .so 逆向：JNI 介面、Ghidra 分析 ARM64

練習：自己寫的 Android app 改掉驗證邏輯重簽安裝。

## 第七階段：綜合實戰

30. CTF 逆向題解題流程：先分類（本機驗證/連網/演算法還原）再選工具
31. 加密 exe 實戰（基礎課程 Lesson 57 延伸）：完整分析報告寫法
32. 寫自己的 crackme 給別人破：驗證邏輯設計、加殼、反除錯

## 工具清單

- Ghidra、gdb（pwndbg）、radare2/rizin、x64dbg（Windows）
- Frida、angr、z3、pwntools
- jadx、apktool、dnSpy、ILSpy
- Detect It Easy（查殼）、UPX、binwalk

## 練習來源

- crackmes.one（依難度 1 到 5 往上）
- picoCTF Reverse Engineering
- FLARE-On 歷年題目（進階）
- 自己寫、自己編譯、自己破的程式

---

[回課程目錄](../index.html)
