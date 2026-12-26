---
layout: track
title: "Reverse 逆向工程"
---

把程式拆開看它到底在做什麼：組合語言、反編譯、動態除錯、加殼混淆，最後自己寫 crackme、分析加密 exe。

<details class="unit-group track-group">
<summary><span>基礎課程（Lesson 30-36）</span><span class="course-group-meta">7 項</span></summary>
<ul>
<li><a href="../lessons/unit7-lesson1.html">Lesson 30：程式怎麼跑的（CPU、暫存器、記憶體、stack/heap）</a></li>
<li><a href="../lessons/unit7-lesson2.html">Lesson 31：組合語言入門（mov、cmp、jmp、call）</a></li>
<li><a href="../lessons/unit7-lesson3.html">Lesson 32：ELF / PE 檔案結構（file、strings、objdump）</a></li>
<li><a href="../lessons/unit7-lesson4.html">Lesson 33：Ghidra 靜態分析（反編譯、找 main、追字串）</a></li>
<li><a href="../lessons/unit7-lesson5.html">Lesson 34：動態分析（gdb 下斷點、改暫存器）</a></li>
<li><a href="../lessons/unit7-lesson6.html">Lesson 35：crackme 練習（找密碼比對、patch 跳轉）</a></li>
<li><a href="../lessons/unit7-lesson7.html">Lesson 36：加密 exe 實戰（連網驗證怎麼看）</a></li>
</ul></details>

## 架構分組（照 Hello-CTF 目錄方式編）

- **環境工具**：Ghidra、x64dbg、gdb、Frida、jadx/apktool（Lesson 32–34、R114、R124、R127–R128）。
- **專題**：組合語言與檔案格式（Lesson 30–32、R101–R110）、加殼混淆（R111–R121）、
  Windows（R122–R125）、Android（R126–R129）、kernel／韌體／IoT（R201–R207）、
  強保護對抗（R208–R211）、其他平台（R212–R214）。
- **進階**：漏洞挖掘配合逆向（R215–R217）、專家研究地圖（R301–R312）。
- **實戰**：crackme 與加密 exe（Lesson 35–36）、惡意程式與 IOC（R125、R131、R133–R134）、
  中階賽題專題（R135）、進階每課後賽題拆解＋ctf-labs 材料包、FLARE-On 綜合（R220）。

## 之後路線

目前全課程最完整的一條線，四套都有：基礎 Lesson 30-36 → [中階 R101-R134（34 課，已完成）](../advanced/reverse-r1.html) → [進階 R201-R221（21 課，已完成）](../advanced/reverse-r2.html) → [專家 R301-R312（12 課，已完成）](../advanced/reverse-r3.html)。

## 怎麼開始

先照順序讀完上面的基礎課、作業做完，再接中階。還沒讀過網路與 Linux 地基的人，先從[基礎階段](basic.html) Lesson 1 開始，不要直接跳進來。

---

[回課程目錄](../index.html) | [課程結構](../STRUCTURE.html)
