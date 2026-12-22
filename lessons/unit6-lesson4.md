---
layout: page
title: "Lesson 30：Ghidra / 組合語言"
---


### 1. 概念講解

逆向工程（Reverse Engineering）是把已編譯的二進制檔（如 `.exe`、ELF）還原成人類可讀的程式碼，以了解它做了什麼。Ghidra 是美國國家安全局（NSA）開發的免費反組譯工具，可以將機器碼還原為組合語言與擬似碼（Pseudocode）。組合語言是 CPU 直接執行的指令，每一行對應一個簡單操作，例如「把數字放進暫存器」、「比較兩個數」、「跳到另一行指令」。

這課接續學校 C++ 課程，建議先理解變數、迴圈、函數呼叫在組合語言中長怎樣，再用 Ghidra 實際分析簡單的二進制檔。

### 2. 指令範例（Arch Linux）

安裝 Ghidra（需 Java，若尚未安裝）：

```bash
sudo pacman -S ghidra
```

或從官網下載 ZIP 並解壓後執行：

```bash
./ghidraRun
```

使用 objdump 查看二進制檔的組合語言（僅示範，將 `./program` 換成實際檔案）：

```bash
objdump -d ./program | head -100
```

查看檔案類型：

```bash
file ./program
```

查看動態連結的函數：

```bash
ldd ./program
```

### 3. 講義後作業

**概念驗證題**

1. Ghidra 是什麼？它可以做什麼？
2. 組合語言與高級語言（如 C++）有什麼不同？
3. 反組譯（Disassembly）與反編譯（Decompilation）的差別是什麼？
4. 在 Arch Linux 上，哪個指令可以查看二進制檔的組合語言？（需先安裝 `binutils`）

**對應挑戰（Ghidra / 組合語言）**

- 用 Ghidra 開啟簡單的 C++ 編譯二進制檔，找出 main 函數。
- 辨識組合語言中的比較指令（如 `cmp`）與跳轉指令（如 `jmp`、`je`）。
- 嘗試將二進制檔反組譯為擬似碼，理解程式流程。

### 4. 分級提示

**提示一**：用 Ghidra 開啟二進制檔後，先找到 `main` 函數，觀察其中的 `cmp`（比較）與 `jmp`/`je`（條件跳轉）指令，這通常是程式做判斷的地方（例如檢查密碼是否正確）。

**提示二**：組合語言中的暫存器（如 `eax`、`rax`）用來暫存數值，`call` 指令用來呼叫函數。若卡住，可先從學校 C++ 課的簡單程式開始，編譯後用 Ghidra 開啟，對照原始碼與組合語言的差異。

<details>
<summary>參考作答（點擊展開，不含完整攻擊答案）</summary>

1. Ghidra 是 NSA 開發的免費反組譯工具，可將二進制檔還原為組合語言與擬似碼，協助逆向分析。
2. 組合語言對應 CPU 直接執行的指令，每一行操作簡單且與硬體密切相關；高級語言（如 C++）較接近人類閱讀，需編譯後才能執行。
3. 反組譯將機器碼轉成組合語言；反編譯則進一步轉成類似高級語言的擬似碼，較易讀但可能不完全準確。
4. `objdump -d`（需先以 `sudo pacman -S binutils` 安裝）。
</details>

[← 上一課：Lesson 29 Natas 29-33（Perl / PHP 內部）](unit6-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 31 朋友加密 exe 挑戰 →](unit6-lesson5.html)
