---
layout: page
title: "Lesson 33：Ghidra 靜態分析（反編譯、找 main、追字串）"
---

### 1. 概念講解

Ghidra 是美國國家安全局（NSA）開發的免費逆向工程工具，用來分析已編譯的二進制檔案（例如 ELF、PE）。它最實用的功能是「反編譯（Decompilation）」，能把機器碼還原成類似 C 語言的擬似碼，讓人不用逐行讀組合語言也能大概理解程式在做什麼。靜態分析指的是不執行程式，只檢查檔案內容即可得出資訊的方法。

生活上可以想像成拆開一台已經組裝好的機器，看看裡面有什麼零件、零件怎麼連接、開關分別控制什麼，而不需要把電開上去實際運行。反編譯結果不是原始碼，變數名稱、註解、函數結構都會遺失，擬似碼只是 Ghidra 根據機器碼猜測出來的近似邏輯，可能有錯誤或難以閱讀的地方，分析時要抱持「參考而非絕對」的態度。

在 Ghidra 中，第一步通常是建立專案並匯入二進制檔案，接著等待自動分析完成，再找到程式的進入點 main 函數。main 是 C 語言程式執行起點，大部分關鍵邏輯都會從 main 出發，所以找到 main 就等於找到分析的起點。之後可以在反編譯視窗中閱讀 main 內容，觀察條件判斷、函數呼叫與字串使用。

「追字串」是指找出程式中出現的文字資料（例如「Correct password」、「Wrong answer」、「Flag:」等），並追蹤哪些程式碼位置參照（XREF）這些字串。很多 crackme 或 CTF 題目會把提示文字藏在二進制檔裡，透過字串參照可以快速定位驗證邏輯所在，而不需要從頭讀完整個程式。

Ghidra 還允許重新命名變數與函數，將原本晦澀的名稱（如 `local_8`、`FUN_00101234`）改成有意義的名稱（如 `password_input`、`check_password`），這樣反覆閱讀時會更容易理解邏輯。靜態分析不需要執行程式，因此比較安全，適合初學者先建立對二進制檔結構的直覺。

### 2. 指令範例（Arch Linux）

安裝 Ghidra：

```bash
sudo pacman -S ghidra
```

或從官網下載 ZIP，解壓後執行：

```bash
./ghidraRun
```

範例 C 程式（範例.c）：

```c
#include <stdio.h>
#include <string.h>

int check_password(const char *input) {
    const char *correct = "secret123";
    if (strcmp(input, correct) == 0) {
        return 1;
    }
    return 0;
}

int main() {
    char buf[64];
    printf("Enter password: ");
    scanf("%63s", buf);
    if (check_password(buf)) {
        printf("Correct!\n");
    } else {
        printf("Wrong!\n");
    }
    return 0;
}
```

編譯範例程式：

```bash
gcc -o example example.c
```

查看檔案類型：

```bash
file ./example
```

使用 strings 列出檔案中的可列印字串：

```bash
strings ./example
```

用 Ghidra 開啟二進制檔案（建立新專案後匯入 `./example`，等待自動分析完成）。

在 Symbol Tree 中找到 `main` 與 `check_password`，雙擊開啟反編譯視窗閱讀擬似碼。

在反編譯視窗中按 `g` 跳到地址，或在 Listing 視窗中搜尋字串參照（XREF）來追蹤字串使用位置。

對變數或函數重新命名：選擇項目後按 `L`（變數）或 `N`（函數），輸入有意義的名稱。

### 3. 講義後作業

**概念驗證題**

1. Ghidra 的反編譯結果與原始程式碼有什麼不同？為什麼不能把反編譯結果當成完整原始碼？
2. 在 C 語言程式中，main 函數扮演什麼角色？為什麼逆向分析時通常先找 main？
3. 什麼是字串參照（XREF）？在 Ghidra 中如何利用字串參照快速定位程式中的驗證邏輯？

**對應練習**

- 自己編寫一個簡單的 C 程式（類似上面的範例，包含主函數與幾個字串提示），用 gcc 編譯後用 Ghidra 開啟，找到 main 並閱讀反編譯視窗。
- 在 Ghidra 中找出程式中所有可列印字串，並追蹤哪些位置參照這些字串，嘗試將變數與函數重新命名以幫助理解。
- 前往 crackmes.one 尋找難度較低的簡單 crackme 題目，只使用靜態分析（不執行程式）嘗試理解程式流程與驗證邏輯的位置。

### 4. 分級提示

**提示一**：Ghidra 開檔後先別急著讀組合語言，先看 Symbol Tree 找到 `main` 與自定義函數，雙擊開啟反編譯視窗，從 main 開始順著函數呼叫往下看。

**提示二**：若想知道程式裡出現了什麼字串，可先用 `strings` 指令快速掃過，或在 Ghidra 的 Defined Strings 視窗中查看，再點擊字串查看它的 XREF（參照位置），就能跳到使用該字串的程式碼。

<details>
<summary>參考作答（點擊展開，不含完整攻擊答案）</summary>

1. 反編譯結果是擬似碼，變數名稱、註解、原始函數結構都已遺失，類型推斷也可能不準確，只能作為輔助理解，不能完全還原原始碼。
2. main 是程式執行的入口點，大部分邏輯會從 main 呼叫其他函數展開，找到 main 就能找到分析起點。
3. XREF 是指程式碼中參照某個資料（如字串）的位置，透過字串的 XREF 可以快速定位使用該字串的驗證或輸出邏輯，而不需從頭掃描整個程式。
</details>

### 5. 完成勾選框

- [ ] Lesson 33 Ghidra 靜態分析（反編譯、找 main、追字串）已完成

---
 
[← 上一課：Lesson 32 ELF / PE 檔案結構](unit7-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 34 動態分析 →](unit7-lesson5.html)
