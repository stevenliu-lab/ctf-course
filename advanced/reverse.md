---
layout: page
title: "進階課程：Reverse 逆向工程大綱"
---

基礎課程 Lesson 30-36 的延伸。共 32 課，依序讀、每課作業真的動手做。

## 前置條件

- 基礎課程第七單元（Lesson 30-36）讀完，作業有真的動手做
- 看得懂基本 x86-64 組合語言，能用 Ghidra 反編譯、gdb 下斷點
- 會寫 Python，會用 pwntools 跟程式互動

## 第一階段：組合語言與呼叫慣例

1. [進階 Reverse 1：x86-64 暫存器全貌](reverse/lesson1.html)
2. [進階 Reverse 2：常用指令精讀](reverse/lesson2.html)
3. [進階 Reverse 3：System V 呼叫慣例](reverse/lesson3.html)
4. [進階 Reverse 4：Stack frame 完整拆解](reverse/lesson4.html)
5. [進階 Reverse 5：編譯器最佳化對反編譯的影響](reverse/lesson5.html)
6. [進階 Reverse 6：ARM64 基礎對照](reverse/lesson6.html)

## 第二階段：靜態分析進階

7. [進階 Reverse 7：Ghidra 進階操作](reverse/lesson7.html)
8. [進階 Reverse 8：認出常見函式與加密迴圈](reverse/lesson8.html)
9. [進階 Reverse 9：還原演算法改寫成 Python](reverse/lesson9.html)
10. [進階 Reverse 10：符號執行 angr 與 z3](reverse/lesson10.html)
11. [進階 Reverse 11：虛擬機保護概念](reverse/lesson11.html)

## 第三階段：動態分析進階

12. [進階 Reverse 12：gdb 進階與 pwndbg](reverse/lesson12.html)
13. [進階 Reverse 13：Patch 與繞過檢查](reverse/lesson13.html)
14. [進階 Reverse 14：Frida 動態插樁](reverse/lesson14.html)
15. [進階 Reverse 15：strace 與 ltrace 追蹤](reverse/lesson15.html)
16. [進階 Reverse 16：反除錯與對策](reverse/lesson16.html)

## 第四階段：加殼與混淆

17. [進階 Reverse 17：常見殼辨識](reverse/lesson17.html)
18. [進階 Reverse 18：手動脫殼找 OEP](reverse/lesson18.html)
19. [進階 Reverse 19：字串混淆與控制流平坦化](reverse/lesson19.html)
20. [進階 Reverse 20：.NET 與 Java 逆向](reverse/lesson20.html)
21. [進階 Reverse 21：PyInstaller 解包還原](reverse/lesson21.html)

## 第五階段：Windows 逆向

22. [進階 Reverse 22：PE 格式深入](reverse/lesson22.html)
23. [進階 Reverse 23：Windows API 常用面](reverse/lesson23.html)
24. [進階 Reverse 24：x64dbg 實作](reverse/lesson24.html)
25. [進階 Reverse 25：惡意程式分析概念](reverse/lesson25.html)

## 第六階段：Android 逆向

26. [進階 Reverse 26：APK 結構](reverse/lesson26.html)
27. [進階 Reverse 27：jadx 與 apktool 改包重簽](reverse/lesson27.html)
28. [進階 Reverse 28：Frida hook Android](reverse/lesson28.html)
29. [進階 Reverse 29：Native .so 逆向](reverse/lesson29.html)

## 第七階段：綜合實戰

30. [進階 Reverse 30：CTF 逆向題解題流程](reverse/lesson30.html)
31. [進階 Reverse 31：加密 exe 完整分析報告](reverse/lesson31.html)
32. [進階 Reverse 32：寫自己的 crackme](reverse/lesson32.html)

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
