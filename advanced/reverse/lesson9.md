---
layout: page
title: "進階 Reverse 9：還原演算法改寫成 Python"
---

### 概念講解

逆向工程的終極目標不只是「看懂」二進位程式在做什麼，而是能把它的邏輯還原成可執行、可驗證、可擴充的程式碼。當你在 Ghidra 或 IDA 中反編譯出一個序號驗證函式，得到的是一段近似 C 語言的擬代碼；它告訴你程式如何處理輸入、如何做運算、如何比對結果，但並不代表你可以直接拿這段擬代碼去產生合法輸入。這一課要教的就是「還原演算法改寫成 Python」：把反編譯出的邏輯轉譯成 Python，好讓你快速測試輸入、自動產出合法序號（keygen），或將暴力破解轉成直接求解。

常見的誤解第一，以為反編譯出來就是原始碼。事實上反編譯器只能還原邏輯近似，變數名稱、註解、資料結構定義都已遺失，編譯器最佳化還可能重組指令順序、合併基本區塊，所以你讀到的擬代碼只是近似圖，不等於原始原始碼。第二，以為一條組譯語言對應一行 Python。實際上編譯後的指令可能跨基本區塊跳轉，條件分支、迴圈展開、整數溢位行為都會讓一對一對應變得困難，改寫時要看的是整個控制流程圖（CFG）與單靜態賦值（SSA）後的資料流，而不是孤立指令。第三，以為必須完全一致才算正確。Python 整數是任意精度，C 語言整數有固定位寬與溢位行為，改寫時要注意模 2^32、有號位移、端序與結構體對齊，否則輸出會和原程式不同。

在 CTF 中這項能力適用於 keygenme、reversing 與部分配對類題目。出題者通常把驗證邏輯藏在二進位裡，要求你給出合法的輸入（序號、密鑰、flag 片段）才能通過。若每次都要執行二進位並嘗試不同輸入，速度很慢；一旦你把驗證演算法還原成 Python，就能在記憶體內快速試算，甚至反推出合法輸入，把分鐘級的暴力破解縮減到秒級。這也是進階逆向從「讀程式」邁向「寫解題工具」的關鍵一步。

改寫時務必保留邏輯等價而不是指令等價。你要確認輸入長度檢查、每個位元組的變換步驟、迴圈次數與終止條件、最終比對方式，這些才是決定輸入合法與否的核心。練習時先寫小的 C 練習程式，自行編譯後再用 Ghidra 反編譯，最後用 Python 重寫並對比輸出，這樣才能在沒有標準答案的情況下驗證自己的還原是否正確。

### 指令與工具

- gcc：編譯 C 語言練習程式，產生可供逆向分析的二進位檔與除錯資訊。
- objdump：反組譯二進位檔，檢視組譯語言、函式入口與控制流程。
- readelf：檢視 ELF 檔案的段落、符號表與動態連結資訊，確認程式結構。
- Ghidra：靜態反編譯工具，將組譯語言轉成擬 C 程式碼，協助理解演算法邏輯。
- gdb：動態除錯工具，執行程式時檢視暫存器、記憶體與堆疊，追蹤驗證流程。
- python3：將還原出的演算法改寫成 Python，快速試算輸入輸出與產生合法序號。
- xxd / hexdump：檢視二進位檔案與程式輸出的十六進位資料，確認位元組順序。
- strace / ltrace：觀察程式執行時的系統呼叫與函式呼叫，輔助確認輸入輸出行為。

### 作業

下列練習請自行編譯、執行與逆向，不要請他人給密碼或 flag：

練習一：序號驗證
將以下 C 程式碼儲存為 keygen_check.c，自行以 gcc 編譯後，用 Ghidra 反編譯 main 與 verify 函式，還原出驗證演算法，再用 Python 重寫並產出合法序號。

```c
#include <stdio.h>
#include <string.h>

int verify(const char *serial) {
    if (strlen(serial) != 8) return 0;
    unsigned int sum = 0;
    for (int i = 0; i < 8; i++) {
        sum += (unsigned char)serial[i] * (i + 1);
        sum ^= (sum << 3);
    }
    return sum == 0x12345678;
}

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <serial>\n", argv[0]);
        return 1;
    }
    if (verify(argv[1])) {
        printf("Accepted\n");
    } else {
        printf("Rejected\n");
    }
    return 0;
}
```

練習二：位元變換驗證
將以下程式碼儲存為 bit_check.c，同樣自行編譯與逆向，還原出對輸入字串的位元操作與模運算，改寫成 Python 驗證。

```c
#include <stdio.h>
#include <string.h>

int check(const char *s) {
    if (strlen(s) != 6) return 0;
    unsigned int v = 0;
    for (int i = 0; i < 6; i++) {
        v = ((v << 5) | (v >> 27)) + (unsigned char)s[i];
        v ^= 0x9E3779B9;
    }
    return v == 0xA5A5A5A5;
}

int main(int argc, char *argv[]) {
    if (argc < 2) return 1;
    puts(check(argv[1]) ? "OK" : "FAIL");
    return 0;
}
```

對應題型：crackmes.one 上的 keygenme 與 simple crackme、picoCTF 的 reversing 類題目，通常要求你從二進位還原驗證邏輯並給出合法輸入，練習時只看題目描述與二進位檔，不索取標準答案。

### 分級提示

提示一方向：先找出驗證函式的入口與輸入長度檢查，再追蹤每個位元組經過的加法、異或、位移與模運算，把步驟寫下來才是還原的關鍵。

提示二關鍵指令：用 `objdump -d` 反組譯確認函式邊界，用 Ghidra 反編譯看擬代碼，最後用 `python3` 逐行對比輸出，發現差異再修正邏輯。

<details>
<summary>參考作答（展開後僅說明方法，不含挑戰密碼或 flag）</summary>

參考作答應說明：如何在 Ghidra 中找到 verify / check 函式，如何辨識迴圈與終止條件，如何將 C 語言的無號整數溢位模擬為 Python 的 `& 0xFFFFFFFF`，如何逐位組測試輸出，以及如何在 Python 裡重建相同的位元變換並反推合法輸入。實際的合法序號與 flag 請自行透過上述方法產出，不在此處給出。
</details>

### 完成勾選

- [ ] 進階 Reverse 9 還原演算法改寫成 Python 已完成。

---

[← 上一課：進階 Reverse 8 認出常見函式與加密迴圈](lesson8.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 10 符號執行 angr 與 z3 →](lesson10.html)
