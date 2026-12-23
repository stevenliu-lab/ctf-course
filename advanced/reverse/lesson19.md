---
layout: page
title: "進階 Reverse 19：字串混淆與控制流平坦化"
---

### 1. 概念講解

字串混淆與控制流平坦化是二進位程式中兩種常見的靜態分析阻礙技術，進階 CTF 逆向關卡幾乎一定會用到其中一種或兩種。字串混淆的目的是讓 `strings` 與簡單的靜態搜尋抓不到明文訊息、錯誤提示或與 flag 相關的字串；常見手法包括將字串以 XOR 或其他簡單加密方式儲存在 `.rodata` 中，執行時再解密成明文，或是把字串拆成多個片段，在運行時透過查表或迴圈重新組裝。控制流平坦化則把原本的 if-else、switch 與迴圈重組成一個巨大的 dispatcher，通常是一個 `switch(state)` 迴圈，每個基本區塊都變成一個 `case`，執行順序由 `state` 變數決定，控制流圖（CFG）看起來像一個扁平的圓圈，Ghidra 產出的假碼流程圖會變得極難追蹤。

為什麼要學這兩者？因為單靠靜態分析通常會卡住：`strings` 找不到明確線索，反編譯後的假碼充滿跳轉表與狀態機，無法直接看出驗證邏輯。此時必須轉向動態除錯與動態分析，在程式運行時觀察解密後的明文字串、dispatcher 的狀態轉移，以及每個 `case` 實際做了什麼比對。

初學者常有幾個誤解。第一個誤解是「字串經過 XOR 混淆就安全了」，其實解密例行程式本身就在二進位中，key 與解密邏輯都會留下痕跡，動態除錯在解密後 dump 記憶體即可拿到明文。第二個誤解是「控制流平坦化無法逆向」，dispatcher 其實有固定模式，找到 `state` 變數與各 `case` 對應的邏輯，照順序還原就能還原驗證流程，平坦化增加的是分析成本，不是不可破。第三個誤解是「動態除錯就能輕鬆破解」，進階題還會搭配反除錯技巧，必須先處理反除錯才能安全地動態追蹤。

在 CTF 中，這兩種技術常出現在 picoCTF Reverse Engineering 與 crackmes.one 的中高難度關卡。flag 常被拆成多段經過字串混淆的資料，驗證邏輯則藏在控制流平坦化的 dispatcher 裡。解題關鍵在找出解密函式的下斷點、找到 dispatcher 的入口與 `state` 變數，再搭配 gDB 單步追蹤運行時行為。在實際逆向時，字串混淆與控制流平坦化常同時出現，甚至會再搭配反除錯與殼保護形成多層防禦。例如，一個關卡可能先用 UPX 殼包裹，進入原始程式後，flag 被切成數段以 XOR 儲存在 `.rodata`，驗證邏輯則藏在平坦化的 dispatcher 裡，每個 `case` 只負責比對一小段輸入，最後再交叉驗證。這種設計的目的不是讓逆向變不可能，而是把靜態分析的成本拉高到大多數人不願意繼續，逼解題者轉向動態除錯。面對這種題目，最有效的心法是「先找入口，再找痕跡，最後動態觀察」：先定位解密函式或 dispatcher 入口，再找出 `state` 變數與解密 key 的儲存位置，最後在 gdb 中下斷點，看記憶體在運行時長成什麼樣子。

惡意程式分析也會遇到相同技術，惡意軟體常用字串混淆隱藏 C2 伺服器位址與命令關鍵字，用控制流平坦化阻礙自動化沙箱與反組譯器的行為判斷。無論是 CTF 題目或惡意樣本，分析原則相同：只在隔離環境（虛擬機或沙盒）中執行，不取得或傳播真實惡意樣本，所有練習皆以讀者自編譯的乾淨二進位檔為主。

破解這兩種技術的實戰流程分為三步。字串混淆方面，先在 `.rodata` 中找到可疑的非明文資料，用交叉參考（XREF）追蹤到使用該資料的解密函式，在解密結束處下斷點，用 `x/s` 將解密後的明文字串從記憶體 dump 出來。控制流平坦化方面，先找到 dispatcher 的 `switch(state)` 與 `state` 變數的儲存位置，觀察每次迴圈 `state` 如何變更，畫出各 `case` 的轉移順序，再逐個還原每個基本區塊的比對邏輯。這兩步都建立在讀者已讀完 Lesson 30-36 的 gdb 基本操作與 Lesson 17 殼辨識、Lesson 18 脫殼找 OEP 的基礎上：殼辨識與脫殼是第一層防禦，脫殼後若仍遇到字串混淆與平坦化，才用本課的技巧進一步分析；gdb 下斷點、單步、看暫存器與檢視記憶體的操作，則直接應於尋找解密點與追蹤 `state` 變數之上。

字串混淆與控制流平坦化也有常見變體，逆向者應留意。字串方面，有些程式不直接儲存加密字串，而是在運行時由多個即數（immediate）組裝，或透過查表（lookup table）以索引取值，`strings` 與簡單搜尋都抓不到完整明文，這時需在組裝完成後的記憶體位置下斷點。控制流方面，除了 `switch(state)` 的 dispatcher，也有用函數指標表、跳轉表（jump table）或間接跳轉（indirect jump）實作的平坦化，CFG 上看起來同樣扁平，但缺少明顯的 switch 關鍵字，須在 `objdump -d` 中尋找間接跳轉指令與跳轉表。遇到這些變體時，動態除錯仍是最可靠的手段：在間接跳轉或函數指標呼叫處下斷點，觀察實際的跳轉目標與執行順序，即可還原控制流。

這兩種技術與前面課程的殼保護不同：殼保護主要阻擋程式載入與靜態載入分析，而字串混淆與控制流平坦化是在程式已載入、可被反組譯的情況下，刻意讓邏輯難以閱讀。因此，脫殼後若仍看不懂假碼，通常就是遇到了字串混淆或平坦化，此時才適用本課的技巧。讀者已具備 Lesson 30-36 的 gdb 基本操作，可直接將下斷點、單步、看暫存器、檢視記憶體的技巧應用於尋找解密點與追蹤 `state` 變數，無需重新學習基礎除錯操作。

關於練習原則，本課所有練習皆以讀者自編譯的程式為主，惡意程式只講概念與隔離環境，不提供任何真實惡意樣本的取得方式，也請讀者自行準備乾淨二進位檔進行實驗，避免接觸不明來源檔案。

### 2. 指令與工具

- `strings`：提取二進位中可列印字串，快速確認是否殘留明文訊息或明顯的字串混淆線索。
- `objdump -s -j .rodata`：查看唯讀資料區段的原始位組，觀察字串是否以加密或 XOR 編碼形式儲存，而非明文。
- `objdump -d`：反組譯二進位，找出字串解密函式、dispatcher switch 與 `state` 變數使用的位置。
- `readelf -S` / `readelf -x .rodata`：檢視 ELF 區段表與區段內容，確認資料區段是否為明文或可疑的雜湊資料。
- `gdb`：動態除錯器，在解密函式或 dispatcher 入口下斷點，單步觀察解密後的明文字串與 `state` 變數的變化。
- `x/s` 與 `x/i`（gdb 子命令）：檢視記憶體中的字串與組合語言指令，確認解密結果與跳轉目標。
- `info registers`（gdb 子命令）：查看暫存器值，追蹤 `state` 變數與條件跳轉的比對結果。
- `ltrace` / `strace`：觀察函式庫呼叫與系統呼叫，判斷程式是否呼叫解密、字串比對等關鍵函式。
- `Ghidra`：反組譯平台，檢視控制流圖，識別 dispatcher 與各基本區塊的邏輯，確認平坦化結構。
- `radare2 / r2`：輕量反組譯與除錯工具，適合快速查看字串交叉參考與控制流轉移。

### 3. 作業

請自行編譯以下練習程式，並在隔離環境中嘗試分析，不提供密碼或 flag：

練習 A：字串混淆。編譯下列程式，觀察 `strings` 是否抓不到明文預期輸入，再用 `gdb` 在解密函式下斷點，於解密完成後檢視記憶體中的明文字串。

```c
/* string_obf.c - 字串混淆練習，請自行編譯，並自行修改 encoded 與 XOR_KEY
   為你想練習的比對值，不要放入真實的 flag 或密碼 */
#include <stdio.h>
#include <string.h>

/* 範例：預期字串以 XOR 編碼後儲存，避免直接出現在二進位中。
   請自行替換 encoded 內容與 XOR_KEY。 */
static const unsigned char encoded[] = { 0x23, 0x1e, 0x3c, 0x41, 0x5a, 0x0f };
#define XOR_KEY 0x5a

static void decrypt(unsigned char *out, const unsigned char *in, size_t n) {
    for (size_t i = 0; i < n; i++) {
        out[i] = in[i] ^ XOR_KEY;
    }
}

int main(void) {
    char input[64];
    printf("Enter key: ");
    if (scanf("%63s", input) != 1) {
        return 1;
    }

    unsigned char dec[sizeof(encoded)];
    decrypt(dec, encoded, sizeof(encoded));
    dec[sizeof(encoded) - 1] = '\0';

    if (strcmp(input, (const char *)dec) == 0) {
        puts("Accepted.");
    } else {
        puts("Rejected.");
    }
    return 0;
}
```

練習 B：控制流平坦化。編譯下列程式，找出 dispatcher 的 `switch(state)` 與 `state` 變數，用 `gdb` 單步追蹤各 `case` 的執行順序，觀察每個基本區塊做了什麼比對。

```c
/* flatten.c - 控制流平坦化練習，請自行編譯，並自行修改各 case 的驗證條件
   為你想練習的邏輯，避免使用明文比對與真實的 flag */
#include <stdio.h>
#include <string.h>

int main(void) {
    char input[64];
    printf("Enter key: ");
    if (scanf("%63s", input) != 1) {
        return 1;
    }

    /* state 變數控制執行順序，各 case 為一個基本區塊 */
    int state = 0;
    while (state != -1) {
        switch (state) {
        case 0:
            if (strlen(input) < 4) {
                state = -1;
                break;
            }
            state = 1;
            break;
        case 1:
            /* 請自行替換為你想練習的驗證條件 */
            if (input[0] != input[3]) {
                state = -1;
                break;
            }
            state = 2;
            break;
        case 2:
            if (input[1] != input[2]) {
                state = -1;
                break;
            }
            state = 3;
            break;
        case 3:
            puts("Accepted.");
            state = -1;
            break;
        default:
            puts("Rejected.");
            return 1;
        }
    }
    return 0;
}
```

對應題型：crackmes.one 上標註「obfuscated」、「flattening」或「string-encryption」的逆向關卡，以及 picoCTF Reverse Engineering 中出現字串加密與控制流平坦化的二進位題目。題目不給定密碼，請以字串混淆偵測與控制流還原作為切入點，自行決定靜態分析或動態追蹤。

### 4. 分級提示

提示一方向：先用 `strings` 確認二進位中沒有明文 flag 或明顯提示，再在 `.rodata` 中找可疑的加密資料，定位解密函式；對於控制流平坦化，關鍵在找到 `state` 變數與 dispatcher 的入口，照 `state` 轉移順序還原各基本區塊的驗證邏輯。

提示二關鍵指令：用 `gdb -q ./practice`，在解密函式結尾或 dispatcher `switch` 處下斷點，配合 `x/s` 檢視解密後字串，`info registers` 查看 `state` 變數，`x/i` 查看跳轉目標，單步追蹤直到 `Accepted.` 與 `Rejected.` 分支。

<details>
<summary>參考作答（摺疊，不含任何挑戰密碼或 flag 答案）</summary>
1. 用 `strings` 排除明文答案，再用 `objdump -s -j .rodata` 檢視資料區段是否為 XOR 編碼。
2. 用 `objdump -d` 找到解密迴圈與 dispatcher 的 `switch(state)` 結構。
3. 用 `gdb` 在解密函式下斷點，執行至解密完成後，用 `x/s` 檢視記憶體中的明文字串。
4. 對平坦化程式，在 dispatcher 入口下斷點，觀察 `state` 變數的初始值與每次迴圈的變化。
5. 單步追蹤各 `case`，記錄每個區塊的比對條件與跳轉目標，還原完整驗證順序。
6. 整個過程請在虛擬機或隔離環境中進行，不接觸不明來源的真實惡意樣本。
</details>

### 5. 完成勾選

- [ ] 進階 Reverse 19 字串混淆與控制流平坦化 已完成

---
[← 上一課：進階 Reverse 18 手動脫殼找 OEP](lesson18.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 20 .NET 與 Java 逆向 →](lesson20.html)
