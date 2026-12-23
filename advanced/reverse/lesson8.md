---
layout: page
title: "進階 Reverse 8：認出常見函式與加密迴圈"
---

# 進階 Reverse 8：認出常見函式與加密迴圈

讀完基礎 Lesson 30-36、會用 Ghidra 與 gdb 做基本匯入、假碼閱讀與簡易除錯之後，你已經能看懂一般二進位的控制流。進階 reverse 題目與實際二進位分析，經常遇到大量標準函式庫呼叫與自訂加密迴圈；如果每個函數都從頭推導，時間不夠用。本課重點在於「一眼認出常見函式」與「辨識加密迴圈結構」，讓你快速跳過標準庫程式碼，集中精力在自訂邏輯與金鑰處理上。本課不重教 Ghidra/gdb 基礎操作，也不提供任何挑戰密碼、flag 或惡意程式樣本；所有練習以原始碼區塊提供，請讀者自行編譯後實驗，惡意程式相關內容僅限概念與隔離環境分析。

### 1. 概念講解

為什麼要學認出常見函式與加密迴圈？
二進位程式絕大部分指令都屬於標準函式庫（libc）或編譯器插入的輔助程式碼，例如字串長度、記憶體複製、記憶體配對、格式化輸出；這些程式碼在假碼中佔大量篇幅，但與挑戰核心邏輯無關。
如果你能一眼認出 strlen、strcmp、memcpy、malloc、fopen、printf、scanf、rand/srand、time、getpid 等常見函式，就能快速略過，把注意力集中在真正決定 flag 或驗證邏輯的自訂函數上。
這在 CTF reverse 題目中能大幅縮短解題時間，在惡意程式分析中則能快速定位異常行為。

常見誤解一：以為每個函數呼叫都必須逐行反推。
事實上編譯器會把標準函式編譯成固定模式，例如 strcmp 常搭配條件跳轉、memcpy 常出現迴圈式記憶體複製、malloc 呼叫後通常接著寫入配置的記憶體；認出這些模式後，不需要逐條分析組譯就能判斷功能。

常見誤解二：以為加密一定用複雜的演算法庫（如 AES、RSA）。
很多 CTF 題目與簡易惡意程式使用自訂加密迴圈，例如單位元組 XOR、位移、加法輪替、針對陣列逐位元處理的迴圈，鍵可能硬編碼在 .rodata 或透過時間戳產生。
假碼中的 `for` 迴圈、陣列索引運算、位元運算（xor、and、shl、shr）組合，就是自訂加密的典型特徵。

常見誤解三：以為認出函式就等於知道輸入與輸出。
函式簽名、參數順序、呼叫約定（x86-64 System V ABI 的 RDI/RSI/RDX/RCX/R8/R9 與堆疊參數）都會影響行為；認出函式只是第一步，還需結合交叉參考與堆疊變數分析，確認實際傳入什麼資料、回傳值怎麼用。

跟 CTF 的關係：
crackmes.one 上大量驗證類題目會先呼叫 strlen 取得輸入長度、再用 strcmp 或自訂迴圈逐位元組比對；
picoCTF 的 reverse 題常出現自訂加密迴圈，要求你還原演算法並用 Python 重現解密過程（這正是下一課的主題）。
認出常見函式能讓你從假碼中快速定位「哪裡在比較輸入」、「哪裡在做加密」，避免在標準庫程式碼中浪費時間；
辨識加密迴圈則是將二進位邏輯還原成可執行腳本的關鍵第一步。

惡意程式分析方面，同樣適用：
常見函式可用於識別檔案操作、網路通訊、記憶體配置等行為；加密迴圈則常見於組態區塊加密、字串混淆、C2 通訊資料編碼。
本課僅講概念與識別方法，在隔離環境（虛擬機、容器）中進行；不提供惡意程式樣本取得方式，也不鼓勵在未隔離的主機上執行未知二進位檔。

### 2. 指令與工具

下面列出用於認出常見函式與加密迴圈的工具與指令，每項附白話說明，假設你已經會 Ghidra 基本匯入與 gdb 基本除錯。

- Function Signature / FLIRT（Ghidra）：自動識別標準函式庫函數，把匯入的 strlen、strcmp、memcpy 等標記為已知名稱，免去手動猜測。
- Symbol Table / Imported Functions：檢視二進位匯入的外部函數清單，快速掃描程式使用了哪些標準庫功能，例如 fopen 表示檔案操作、socket 表示網路通訊。
- strings 命令：列出二進位中的可顯示字串，常見錯誤訊息、提示文字、硬編碼鍵值都可能藏在其中，配合 Ghidra XRefs 反向追蹤到使用該字串的函數。
- XRefs / Reference Tracker（Ghidra）：從字串或已知函數呼叫反向追蹤，找到所有參考位置，快速定位驗證邏輯與加密迴圈的呼叫點。
- Disassembly / objdump -d：檢視組譯語言，尋找呼叫標準函式的 `call` 指令，以及迴圈結構（條件跳轉回迴圈開頭）。
- gdb disassemble / x/i：在除錯器中反組譯特定函數，逐條檢視指令，確認參數傳遞與迴圈邊界。
- Decompiler / Ghidra 假碼：將組譯轉為近似 C 程式，辨識 `for`/`while` 迴圈、陣列索引、位元運算組合，判斷是否為自訂加密迴圈。
- Loop pattern 辨識：觀察假碼中的遞增索引（i++）、陣列存取（buf[i]）、位元運算（xor、and、shl、shr）與模運算（%），這是自訂加密/解密迴圈的典型特徵。
- 呼叫約定檢查：確認 x86-64 System V ABI 參數暫存器（RDI、RSI、RDX、RCX、R8、R9）與堆疊參數，避免誤判函數參數意義。

### 3. 作業

請自行編譯下列練習程式，載入 Ghidra 與 gdb 進行分析。不指定任何密碼或 flag，重點在於練習「認出常見函式」與「辨識加密迴圈」。這些練習對應 crackmes.one 驗證類題型（字串比對、長度檢查）與 picoCTF reverse 題中常見的自訂加密迴圈題型。

練習一：常見 libc 函式認出（strcmp、strlen、memcpy、malloc）

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    char *expected = malloc(32);
    strcpy(expected, "ctf-course-lesson8");
    if (strlen(argv[1]) != strlen(expected)) {
        printf("Length mismatch\n");
        free(expected);
        return 1;
    }
    if (strcmp(argv[1], expected) == 0) {
        printf("OK\n");
    } else {
        printf("FAIL\n");
    }
    free(expected);
    return 0;
}
```

練習二：簡單 XOR 加密迴圈

```c
#include <stdio.h>
#include <string.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    unsigned char key = 0x5A;
    size_t len = strlen(argv[1]);
    unsigned char out[64];
    for (size_t i = 0; i < len; i++) {
        out[i] = (unsigned char)argv[1][i] ^ key;
    }
    out[len] = '\0';
    printf("Result: %s\n", out);
    return 0;
}
```

練習三：自訂加密迴圈（位移與加法輪替）

```c
#include <stdio.h>
#include <string.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    unsigned char key[] = {0x13, 0x37, 0xCA, 0xFE};
    size_t len = strlen(argv[1]);
    unsigned char out[64];
    for (size_t i = 0; i < len; i++) {
        out[i] = ((unsigned char)argv[1][i] + key[i % 4]) ^ (i & 0xFF);
    }
    out[len] = '\0';
    printf("Result: %s\n", out);
    return 0;
}
```

編譯指令範例（請在隔離環境中自行編譯，僅用於本地練習）：

```bash
gcc -O0 -o ex1 ex1.c
gcc -O0 -o ex2 ex2.c
gcc -O0 -o ex3 ex3.c
```

觀察重點：
- 練習一：Ghidra 是否自動辨識出 strlen、strcmp、malloc、strcpy、free？從 imported functions 清單與 call 指令能快速找出驗證邏輯在哪裡？
- 練習二：假碼中的 `for` 迴圈、陣列索引與 `^` 位元運算組合，是否符合自訂 XOR 加密的特徵？key 變數是常數還是經過運算產生？
- 練習三：迴圈中的 `i % 4` 與 `i & 0xFF` 如何影響加密結果？這類自訂迴圈與標準庫加密函數有什麼不同？

記得只在隔離環境（虛擬機或容器）中執行你自己編譯的練習程式，不要下載或執行來源不明的二進位檔。

### 4. 分級提示

提示一（方向）：先在 Ghidra 的 Symbol Table / Imported Functions 中掃描程式用了哪些標準庫函數，優先認出 strcmp、strlen、memcpy 等驗證相關函式；再從關鍵字串用 XRefs 反向追蹤到呼叫點，找出驗證邏輯；對加密迴圈，觀察假碼中的 `for`/`while` 迴圈、陣列索引與位元運算（xor、shl、shr、and、%），這通常是自訂加密/解密的核心。

提示二（關鍵指令）：重點關注 Ghidra 的 Function Signature/FLIRT、Symbol Table、XRefs/Reference Tracker、Decompiler 假碼，以及 gdb 的 `disassemble` 與 `x/i`；若假碼中出現大量陣列存取與位元運算的迴圈，優先確認呼叫約定與參數暫存器，再判斷加密模式。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

練習一：應能在 imported functions 中看到 strlen、strcmp、malloc、strcpy、free；Ghidra Function Signature 會為它們加上標準名稱，從 call 指令與 XRefs 可快速定位長度檢查與字串比對的位置，無需逐條分析組譯。

練習二：假碼中的迴圈應顯示 `out[i] = argv[1][i] ^ key` 模式，key 為常數 0x5A；這是單位元組 XOR 加密，可透過假碼邏輯還原加密/解密過程。

練習三：迴圈應顯示 `out[i] = (argv[1][i] + key[i % 4]) ^ (i & 0xFF)`，key 為四位元組陣列，i % 4 決定鍵輪替，i & 0xFF 是位置相關的位運算；這屬於自訂加密迴圈，與標準庫加密函數不同。

以上僅為分析方向與工具使用說明，不涉及任何實際挑戰的密碼或 flag。

</details>

### 5. 完成勾選

- [ ] 進階 Reverse 8 認出常見函式與加密迴圈 已完成

---

[← 上一課：進階 Reverse 7 Ghidra 進階操作](lesson7.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 9 還原演算法改寫成 Python →](lesson9.html)
