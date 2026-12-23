---
layout: page
title: "進階 Reverse 30：CTF 逆向題解題流程"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本除錯操作。本章不重複教彙編指令、Ghidra 專案建立或 gdb 基本指令，而是講解面對一個陌生 CTF Reverse 題目時，如何從頭到尾建立完整的解題流程。所有練習請在隔離環境（Linux 虛擬機、容器或網路隔離主機）中進行；講義不提供真實惡意樣本取得方式，也不提供任何挑戰密碼或 flag。

### 概念講解

CTF Reverse 題目不等於「找到一個字串就結束」。出題者通常把驗證邏輯、加密解密、旗標組裝或反調試檢查分散在程式不同階段，單靠隨機猜測或只跑 strings 很難穩定解題。本課的重點是建立一套可重複、可驗證的解題流程：先靜態偵察（file、strings、readelf）、再靜態分析（Ghidra 反組譯假碼）、接著動態確認（gdb 斷點或 Frida hook 印出參數與回傳），最後在隔離環境驗證繞過或修補後的行為。這個流程的核心不是某一個工具，而是「假設 → 驗證 → 修正」的迴圈，避免在錯誤假設上浪費時間。

常見誤解之一，以為 Ghidra 的假碼就是絕對正確。事實上反組譯只是推測，型別、呼叫約定與變數範圍都可能錯，必須用 gdb 檢查暫存器、記憶體與堆疊來驗證；假碼與執行期不符時，應以執行期事實為準，重新檢視 Ghidra 的型別推斷。另一個誤解是認為一定要動態除錯才能解題，實際上靜態反組譯加上字串與交叉引用往往已經鎖定關鍵函式，gdb 與 Frida 主要用來驗證假設或觀察資料流動，而不是替代靜態分析。還有誤解以為 flag 一定以明碼字串存在，很多題目會把旗標加密儲存、拆分成多片段、在執行期動態組裝，或透過 JNI / dlopen 延遲載入，單靠搜尋「flag{」字樣通常找不到東西。

還有一個誤解是把 CTF Reverse 與惡意程式分析混為一談。兩者都用 Ghidra 與 gdb，但 CTF 題目目標是繞過驗證取得旗標，惡意程式分析則關注行為、感染向量與持久化；本課只講解 CTF 逆向概念與隔離環境應用，不提供真實惡意樣本取得方式，也不教如何分析或繞過具體惡意樣本。所有涉及可執行檔的實驗請嚴格限定在隔離環境中，絕不在主機直接執行來源不明的檔案。

跟 CTF 的關係：幾乎所有 Reverse 類別都會考驗這種「從黑盒子還原邏輯」的能力，keygenme、crackme、逆向工程與 pwn 的前置分析都離不開這個流程。出題者常混淆函式名稱、把比對拆成多個函式、加入反調試（檢查 ptrace、TracerPid、/proc 資訊）或將關鍵字串加密存於 .rodata，執行期才解密。練習時應重複「Ghidra 讀邏輯 → gdb/Frida 觀察執行期 → 在隔離環境驗證」的完整迴圈，講義不指定任何題目的密碼或 flag。

白話進階深度：解題流程的價值在於降低不確定性。每一步都應該產出可驗證的結論，例如「verify 函式位於 0x1234，參數在 rdi，回傳 0 代表失敗」，而不是模糊的「覺得這裡比較可疑」。當靜態分析卡住時，優先補足動態觀察；當動態除錯被反調試阻擋時，優先回到靜態分析找繞過路徑。工具只是手段，流程才是讓你在陌生題目上不會迷路的地圖。基礎 Lesson 30-36 已涵蓋 Ghidra 與 gdb 操作，本章不重複教彙編或除錯基礎，直接聚焦在 CTF Reverse 題目的整體解題節奏與判斷原則。

### 指令與工具

- file：確認檔案類型、架構（x86-64/ARM64）與是否已去掉符號（stripped），決定後續 Ghidra 語言編譯器與 gdb 架構，為第一步靜態偵察。
- strings：從二進制檔中擷取可列印字串，尋找可能的錯誤訊息、金鑰相關字串或旗標格式線索，字串不一定直接是 flag，僅作為靜態分析切入點。
- readelf / objdump -d：檢視 ELF 段落、符號表、動態符號與導入函式，找出 main、驗證函式與可疑位址，無需執行程式即可靜態掃描結構。
- Ghidra：匯入檔案並選正確語言編譯器，使用反組譯視圖檢視假碼，透過交叉引用追蹤字串與函式呼叫，重建驗證邏輯；基礎操作已在 Lesson 30-36 學過，本章重點在針對陌生題目快速定位關鍵函式。
- gdb：在隔離環境中執行程式，設定斷點於關鍵函式，檢查暫存器、記憶體與堆疊，驗證靜態分析假設；不重複 gdb 基本指令，直接針對 CTF 題目應用。
- Frida（Interceptor.attach）：不修改檔案的前提下，於執行期攔截函式呼叫並印出參數與回傳值，適用於快速驗證加密/驗證函式行為；搭配 Ghidra 找出目標函式後再 attach。

### 作業

自己編譯練習：講義提供極簡 C 原始碼，編譯成純 Linux 可執行檔供 gdb 與 Ghidra 練習。程式會讀取輸入、對輸入做簡單變換後與內建值比對，比對成功輸出「驗證通過」，否則輸出「驗證失敗」。讀者請自行編譯，用 Ghidra 找出比對邏輯所在函式，接著用 gdb 或 Frida hook 對應函式，印出輸入參數與比對結果，或讓比對函式一律回傳成功，確認輸入任意內容都能通過驗證。這個練習不提供密碼，目標是練習「靜態讀邏輯 → 動態印參數 → 強制回傳」完整流程，講義不提供任何挑戰密碼或 flag。

```c
#include <stdio.h>
#include <string.h>

static const char SECRET[] = "practice-key-30";

static int transform(char c) {
    return (c ^ 0x5A) + 1;
}

static int verify(const char *input) {
    size_t len = strlen(input);
    if (len != strlen(SECRET)) {
        return 0;
    }
    for (size_t i = 0; i < len; i++) {
        if (transform(input[i]) != transform(SECRET[i])) {
            return 0;
        }
    }
    return 1;
}

int main(void) {
    char buf[128];
    printf("輸入驗證碼：");
    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        return 1;
    }
    buf[strcspn(buf, "\n")] = '\0';
    if (verify(buf)) {
        printf("驗證通過\n");
    } else {
        printf("驗證失敗\n");
    }
    return 0;
}
```

編譯與使用建議：自行以 gcc 編譯成原生可執行檔（例如 gcc -o practice30 practice30.c），先用 file 與 readelf 確認架構與符號，再用 Ghidra 反組譯 main 與 verify，找出 transform 與 strcmp 風格的比對呼叫；接著用 gdb 設定斷點於 verify，輸入測試值觀察返回值，或用 Frida Interceptor.attach 印出輸入參數。練習步驟：自行編譯 → Ghidra 讀原生邏輯 → gdb/Frida 觀察執行期 → 在隔離環境驗證。講義不提供密碼，也不指定任何 crackmes.one / picoCTF 題目的 flag。

crackmes.one / picoCTF 對應題型：兩平台都有 Reverse 類題目，常見類型包含 keygenme（依輸入序號生成金鑰）、crackme（繞過本地驗證）與 general reversing（還原加密或組裝旗標）。題目常混淆函式名稱、把比對邏輯拆成多個函式、加入反調試檢查，或把關鍵字串加密儲存於 .rodata 執行期才解密。練習時應重複本課流程：file/strings/readelf 偵察 → Ghidra 讀邏輯 → gdb 或 Frida hook 目標函式印出參數或強制回傳 → 在隔離環境驗證。講義不指定任何題目的密碼或 flag，也不提供取得真實惡意樣本的方式。

### 分級提示

提示一方向：先用 file 與 strings 了解檔案類型與可疑字串，再用 readelf 與 objdump 找出負責驗證的函式與呼叫關係；將檔案放入隔離環境，用 Ghidra 反組譯該函式確認參數傳遞與回傳值意義，接著用 gdb 設定斷點或用 Frida Interceptor.attach 觀察輸入與回傳，必要時讓比對函式一律回傳成功。

提示二關鍵指令：file practice30（檢視類型與架構）→ strings practice30（擷取可疑字串）→ readelf -s practice30（檢視符號表）→ objdump -d practice30（反組譯）→ gdb ./practice30（啟動除錯）→ break verify（設定斷點）→ run（執行）→ print /x $eax 或 print /x $x0（檢視回傳值，依架構而定）；Frida 則用 Interceptor.attach 於目標函式，印出參數與回傳。

<details>
<summary>參考操作步驟（僅說明步驟，不含挑戰密碼或 flag）</summary>
1. 用 file 與 strings 確認檔案類型、架構與可疑字串線索。
2. 用 readelf 與 objdump 檢視符號表與反組譯，定位 main 與驗證函式。
3. 以 Ghidra 匯入並選擇正確語言編譯器，反組譯驗證函式，尋找比對呼叫與字串交叉引用。
4. 確認比對邏輯所在函式與其參數傳遞方式（暫存器或堆疊）。
5. 在隔離環境中執行程式，用 gdb 於驗證函式設定斷點，輸入測試值觀察返回值與記憶體。
6. 如需動態觀察，用 Frida Interceptor.attach 印出輸入參數與回傳值，或讓比對函式一律回傳成功。
7. 在隔離環境輸入任意內容，確認驗證可被繞過；比較僅印出參數與修改行為兩種腳本的差異。
</details>

### 完成勾選

- [ ] 進階 Reverse 30 CTF 逆向題解題流程 已完成

---
[← 上一課：進階 Reverse 29 Native .so 逆向](lesson29.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 31 加密 exe 完整分析報告 →](lesson31.html)
