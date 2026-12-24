---
layout: track
title: "Pwn 記憶體漏洞"
---

程式記憶體被打穿是怎麼回事：stack、buffer overflow、保護機制、format string、ROP。

<details class="unit-group track-group">
<summary><span>基礎課程（Lesson 37-42）</span><span class="course-group-meta">6 項</span></summary>
<ul>
<li><a href="../lessons/unit8-lesson1.html">Lesson 37：Pwn 是什麼（記憶體漏洞、pwntools 環境）</a></li>
<li><a href="../lessons/unit8-lesson2.html">Lesson 38：Stack 與 return address（函式呼叫怎麼存返回位置）</a></li>
<li><a href="../lessons/unit8-lesson3.html">Lesson 39：Buffer overflow 入門（ret2win 實作）</a></li>
<li><a href="../lessons/unit8-lesson4.html">Lesson 40：保護機制（canary、NX、PIE、ASLR、RELRO）</a></li>
<li><a href="../lessons/unit8-lesson5.html">Lesson 41：Format string 漏洞（%x 洩漏、%n 寫入）</a></li>
<li><a href="../lessons/unit8-lesson6.html">Lesson 42：ROP 入門（gadget、ret2libc 概念）</a></li>
</ul></details>

## 之後路線

中階 P1xx 規劃中：ret2libc 完整實作、shellcode 手寫、heap 入門。進階 P2xx：heap 漏洞全套、kernel pwn、瀏覽器 JIT 漏洞概念。先修建議先讀 Reverse 基礎，組合語言與 stack 概念共用。

## 怎麼開始

先照順序讀完上面的基礎課、作業做完，再接中階。還沒讀過網路與 Linux 地基的人，先從[基礎階段](basic.html) Lesson 1 開始，不要直接跳進來。

---

[回課程目錄](../index.html) | [課程結構](../STRUCTURE.html)
