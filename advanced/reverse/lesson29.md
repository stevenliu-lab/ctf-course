---
layout: page
title: "進階 Reverse 29：Native .so 逆向"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本除錯，並讀完上一課的 Frida Android hook。本章不重複講解彙編指令、Ghidra 專案建立或工具安裝，直接進入 Native .so 函式庫的靜態與動態逆向。所有練習請在隔離環境（Linux 虛擬機、容器或網路隔離主機）中進行；講義不提供真實惡意樣本取得方式，也不提供任何挑戰密碼或 flag。

### 概念講解

Native .so 逆向是指分析以 C/C++ 編譯後的動態連結函式庫（Shared Object），通常搭配 Android JNI（Java Native Interface）或純 Linux 可執行檔呼叫。與 Java/Kotlin 等碼逆向不同，.so 編譯後的機器碼沒有類別名稱、方法簽名或原始碼結構，只剩下函式標籤（symbol table）與組譯指令，分析者必須從 Ghidra 反組譯的假碼與 gdb 執行期狀態重建邏輯，這是進階 Reverse 的核心能力。

常見誤解之一，是以為 .so 裡沒有 Java 類別就無法分析。事實上 JNI 函式命名遵循 Java_package_class_method 慣例，Ghidra 可自動識別 JNI_OnLoad 與原生方法註冊，甚至搭配 Java 層呼叫點反推原生函式功能；即使函式被去掉符號（stripped），仍可透過導入表（PLT/GOT）、字串交叉引用與控制流圖定位關鍵邏輯。另一個誤解是認為 .so 逆向一定要動態除錯，靜態反組譯加上字串與交叉引用分析往往已足夠解出許多 CTF 題目，gdb 只是用來驗證假設或觀察記憶體變動。

還有一個誤解是覺得 hook 原生函式就能直接讀出 flag，實際上 flag 可能經過加密、拆分、動態組裝或透過 JNI 傳回 Java 層再處理，單靠 Interceptor.attach 拿到的參數不見得就是最終結果；進階分析者需理解資料在 Java 與原生層之間的轉換邏輯，並搭配 Frida 或 gdb 追蹤完整資料流。同時，許多 .so 會加入反調試、反 Frida 與完整性檢查（例如檢查 ptrace 狀態、模組名稱或 /proc 資訊），動態分析時需先理解這些檢查原理再決定是繞過還是在隔離環境接受其限制。

跟 CTF 的關係：許多 Reverse 題目會把核心驗證、加密解密或旗標生成邏輯放進 .so，剛好利用大多數逆向學習者只熟 Java 層分析的盲點。出題者常混淆函式名稱、把比對拆成多個原生函式、加入 JNI 動態註冊（RegisterNatives）而非靜態註冊，或把關鍵字串加密儲存於 .data/.rodata，執行期才解密。練習時應重複「Ghidra 讀原生邏輯 → gdb/Frida 觀察執行期 → 在隔離環境驗證」的完整流程，講義不指定任何題目的密碼或 flag。

白話進階深度：.so 逆向不是「找到一個字串就結束」，而是學習如何從機器碼重建高階邏輯、理解呼叫約定（ARM64/x86-64 參數傳遞）、解讀 Ghidra 的資料型別推斷，並區分靜態分析能夠確認的部分與必須靠動態執行觀察的部分。基礎 Lesson 30-36 已涵蓋 Ghidra 與 gdb 操作，本章不重複教彙編或除錯基礎，直接聚焦在 Native .so 的結構、JNI 邊界與實戰逆向技巧。

ELF 結構是 .so 逆向的基礎：.text 段放機器碼，.rodata 放唯讀字串與常數，.data/.bss 放可變全域變數，.dynsym/.dynstr 放動態符號與字串表，.dynsym 會記錄被導出或導入的函式名稱。若 .so 被 strip 後符號表縮減，分析者仍可依賴 .dynsym 的動態符號、PLT/GOT 導入表與字串交叉引用來定位關鍵函式；Ghidra 匯入時務必選對語言編譯器（如 ARM:LE:32:default 或 x86-64），否則假碼與呼叫約定都會錯誤。

呼叫約定決定參數如何傳遞：ARM64 通常用 x0-x7 傳參數與回傳值，x86-64 用 rdi、rsi、rdx、rcx、r8、r9，多餘參數放堆疊。理解呼叫約定能幫助你在 Ghidra 假碼中判斷哪個暫存器或堆疊位址對應到 verify 函式的輸入字串指標，並在 gdb 中正確檢視參數。JNI 邊界則是 Java 與原生層交換資料的關鍵：JNI_OnLoad 是原生庫載入時的入口，靜態註冊的原生方法命名遵循 Java_package_class_method 慣例，動態註冊則透過 RegisterNatives 將 Java 方法對應到原生函式指標，後者在 Ghidra 中較難直接對應，需搭配 Java 層呼叫點反推。

反調試與反 Frida 檢查常見於進階題目：程式可能檢查 ptrace 狀態、讀取 /proc/self/status 的 TracerPid、檢查模組名稱是否含 frida，或驗證 .so 的完整性。這些檢查不代表無法分析，而是提醒分析者先在隔離環境確認檢查邏輯，再決定是靜態分析為主，還是繞過檢查後再動態除錯。講義僅講解這些檢查的概念與隔離環境應用，不提供真實惡意樣本取得方式，也不提供繞過具體惡意樣本的手法。

資料流追蹤是 .so 逆向的進階技巧：輸入字串從 Java 層透過 JNI 環境指標（JNIEnv）轉為原生 jstring，再由 GetStringUTFChars 取得 C 語言字串指標傳入 verify，比對結果以 jboolean 或 jint 傳回 Java 層。分析者需在 Ghidra 中追蹤 JNIEnv 參數與 jstring 轉換呼叫，理解資料在兩層間的轉換與所有權，避免誤以為原生層拿到的指標就是最終 flag。所有實驗請嚴格限定在隔離環境（Linux 虛擬機、容器或網路隔離主機）中進行，絕不在主機直接執行來源不明的 .so 或可執行檔。

### 指令與工具

- file：確認 .so 檔案類型、架構（ARM64/x86-64）與是否已去掉符號（stripped），為後續選 Ghidra 語言編譯器與 gdb 架構做準備。
- readelf / objdump -d：檢視 ELF 段落、符號表、動態符號與導入函式，找出 JNI_OnLoad、原生方法名稱與可疑函式位址，無需執行程式即可靜態掃描。
- Ghidra：將 .so 匯入並選擇正確語言編譯器（如 ARM:LE:32:default 或 x86-64），使用反組譯視圖檢視假碼，透過交叉引用追蹤字串與函式呼叫，重建原生邏輯；基礎操作已在 Lesson 30-36 學過，本章重點在原生函式與 JNI 邊界的解讀。
- gdb：在隔離環境中執行載入 .so 的程式，設定斷點於原生函式或 JNI 入口，檢查暫存器、記憶體與堆疊，驗證靜態分析的假設；不再重複 gdb 基本除錯指令，直接針對原生層應用。
- Frida（Interceptor.attach）：在不修改 .so 的前提下，於執行期攔截原生函式呼叫，印出參數與回傳值，適用於快速驗證加密/驗證函式行為；搭配 Ghidra 找出目標函式位址或名稱後再 attach。
- strings：從 .so 中擷取可列印字串，尋找可能的旗標格式、錯誤訊息或加密金鑰相關字串，作為靜態分析的切入點；字串不一定直接是 flag，僅作為線索。

### 作業

自己編譯練習：講義提供極簡 C 原始碼，編譯成供 Android 載入的 .so（或純 Linux 可執行檔供 gdb 練習），程式會讀取輸入、與內建值比對，比對成功輸出「驗證通過」，否則輸出「驗證失敗」。讀者請自行編譯，用 Ghidra 找出比對邏輯所在原生函式，接著用 gdb 或 Frida hook 對應函式，印出輸入參數與比對結果，或讓比對函式一律回傳成功，確認輸入任意內容都能通過驗證。這個練習不提供密碼，目標是練習「讀原生邏輯 → 除錯/hook 印出參數 → 強制回傳」完整流程，並體會 .so 與 Java 層逆向的差異。

```c
#include <stdio.h>
#include <string.h>

static const char SECRET[] = "native-so-practice";

static int verify(const char *input) {
    return strcmp(input, SECRET) == 0;
}

int main(void) {
    char buf[64];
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

編譯與使用建議：自行以 gcc 編譯成原生可執行檔（例如 gcc -o native_practice native_practice.c），或編譯成共享函式庫（gcc -shared -fPIC -o libnative.so native_practice.c）並撰寫極小的 C 主程式透過 JNI 或 dlopen 載入。先用 file 與 readelf 確認架構與符號，再用 Ghidra 反組譯 verify 與 main，找出 strcmp 呼叫與字串參考；接著用 gdb 設定斷點於 verify，輸入測試值觀察返回值，或用 Frida Interceptor.attach 攢印輸入參數。練習步驟：自行編譯 → Ghidra 讀原生邏輯 → gdb/Frida 觀察執行期 → 在隔離環境驗證。講義不提供密碼，也不指定任何 crackmes.one / picoCTF 題目的 flag。

crackmes.one / picoCTF 對應題型：兩平台都有 Native reverse 類題目，通常給一個 .so 或帶有原生庫的可執行檔，要求繞過本地驗證取得 flag。題目常混淆函式名稱、把比對邏輯拆成多個原生函式、使用 JNI 動態註冊（RegisterNatives）而非靜態註冊、或把關鍵字串加密儲存於 .data/.rodata 執行期才解密。練習時應重複本課流程：file/readelf 掃描結構 → Ghidra 讀原生邏輯 → gdb 或 Frida hook 目標函式印出參數或強制回傳 → 在隔離環境驗證。講義不指定任何題目的密碼或 flag，也不提供取得真實惡意樣本的方式。

### 分級提示

提示一方向：先用 file 與 readelf 確認 .so 架構與符號狀態，再用 Ghidra 找出負責驗證的原生函式（如 verify）與其呼叫關係；確認函式簽名與參數後，將檔案放入隔離環境執行，用 gdb 設定斷點或用 Frida Interceptor.attach 觀察輸入參數與返回值，必要時讓比對函式一律回傳成功。

提示二關鍵指令：file native_practice（檢視類型與架構）→ readelf -s native_practice（檢視符號表）→ objdump -d native_practice（反組譯）→ gdb ./native_practice（啟動除錯）→ break verify（設定斷點）→ run（執行）→ print /x $eax 或 print /x $x0（檢視回傳值，依架構而定）；Frida 則用 Interceptor.attach 於目標位址或函式名稱，印出參數與回傳。

<details>
<summary>參考操作步驟（僅說明步驟，不含挑戰密碼或 flag）</summary>
1. 用 file 與 readelf 確認 .so / 可執行檔架構與是否 stripped。
2. 以 Ghidra 匯入並選擇正確語言編譯器，反組譯 main 與 verify，尋找 strcmp 與字串交叉引用。
3. 確認比對邏輯所在原生函式與其參數傳遞方式（暫存器或堆疊）。
4. 在隔離環境中執行該程式，用 gdb 於 verify 設定斷點，輸入測試值觀察返回值與記憶體。
5. 如需動態觀察，用 Frida Interceptor.attach 攢印輸入參數與回傳值，或讓比對函式一律回傳成功。
6. 在隔離環境輸入任意內容，確認驗證可被繞過；比較僅印出參數與修改行為兩種腳本的差異。
</details>

### 完成勾選

- [ ] 進階 Reverse 29 Native .so 逆向 已完成

---
[← 上一課：進階 Reverse 28 Frida hook Android](lesson28.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 30 CTF 逆向題解題流程 →](lesson30.html)
