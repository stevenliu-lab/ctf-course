---
layout: page
title: "進階 Reverse 31：加密 exe 完整分析報告"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本操作。本章不重複教彙編基礎、Ghidra 專案建立或 gdb 基本指令，而是講解面對「加密/壓縮過的可執行檔（encrypted/packed exe）」時，如何從靜態偵察到動態擷取解密後程式碼，並撰寫完整分析報告。所有實驗請在隔離環境（Linux 虛擬機、容器或網路隔離主機）進行；講義不提供真實惡意樣本取得方式，也不提供任何挑戰密碼或 flag。

### 概念講解

加密 exe 的核心困難在於：靜態分析看到的不是真正的程式碼。出題者或保護工具會把原始 .text 段壓縮、XOR 加密或用自訂演算法編碼，只留一小段「解密 stub」負責在執行期還原原始程式碼，再跳轉過去執行。因此 file 與 strings 看到的往往是高 entropy 雜訊，缺少可讀字串與正常的 import 表；直接在 Ghidra 裡反組譯整個檔案，得到的假碼大多是解密迴圈，而非實際驗證邏輯。本課的重點是學會「定位 stub → 觀察執行期解密過程 → 擷取解密後程式碼或資料 → 回到 Ghidra 分析真實邏輯」的完整分析流程，並將過程記錄成可重複的分析報告。

常見誤解之一，以為加密等於無法分析。事實上，無論加密複雜，程式最終必須在 CPU 執行前把解密後的位元組放進可執行記憶體；這一點就是動態分析的切入點。另一個誤解是認為 strings 一定能挖出 flag 或正確輸入，加密 exe 將關鍵資料加密儲存，執行期才解密，單靠搜尋明文幾乎一定失敗。還有誤解認為 Ghidra 的反組譯對加密區段自動正確，實際上 Ghidra 不知道哪段是 stub 還原後的真實程式碼，分析錯誤時必須以 gdb 執行期事實為準，修正段區屬性或重新匯入 dump 後的記憶體。

也有一個誤解是把加密 exe 分析與惡意程式脫殼混為一談。兩者都會遇到 stub、高 entropy 段與執行期解密，但 CTF 的目標是還原驗證邏輯並取得通過條件，惡意程式分析則關注行為與持久化；本課只講解 CTF 逆向概念與隔離環境應用，不提供真實惡意樣本取得方式，也不教如何分析具體惡意樣本。所有涉及可執行檔的實驗請嚴格限定在隔離環境中，絕不在主機直接執行來源不明的檔案。

跟 CTF 的關係：crackmes 與 picoCTF Reverse 類題目經常把正確輸入、驗證金鑰或旗標片段加密儲存於 .rodata，執行期才解密後比對；有些題目更把整段驗證程式碼加密，解密後才建立執行。練習時應重複「file/readelf 偵察段區 → Ghidra 讀解密 stub → gdb 或 Frida 擷取解密後記憶體 → 驗證輸入」的完整迴圈，講義不指定任何題目的密碼或 flag。

白話進階深度：分析報告的價值在於把「猜」變成「證」。每一步都要產出可驗證的結論，例如「解密 stub 位於 0x1234，XOR key 經 rdi 傳遞，解密後緩衝區位於 0x4040a0，長度 16 位元組」，而不是模糊的「覺得這裡有加密」。關鍵觀察點包括段區權限（是否有 RWX 區段）、入口點是否指向可疑 stub、import 表是否異常精簡、加密迴圈中使用的運算（XOR、ADD、ROL 等）與 key 來源。當靜態分析卡住時，優先補足動態觀察；當動態除錯被反調試阻擋時，優先回到靜態分析找繞過路徑。工具只是手段，完整的分析流程才是讓你面對加密 exe 不會迷路的地圖。

進階報告的撰寫方式：分析報告不應只寫最終答案，而要記錄每一個假設與驗證結果。建議結構包含：靜態偵察結果（檔案類型、架構、段區清單、入口點位址）、關鍵函式位址與假碼摘要、解密演算法推測（運算類型、key 長度、key 來源）、動態擷取的記憶體內容（位址、長度、十六進位 dump）、最終驗證輸入與程式輸出。這樣即使換一台機器重新分析，也能依照報告複現相同結果，這正是 CTF 逆向與實務惡意程式分析共通的專業素養；講義只要求在隔離環境下進行，不涉及真實惡意樣本。

另外要注意加密 exe 與位置獨立代碼（PIC）的配合。加密 stub 經常會先呼叫 dlopen 載入額外模組、用 mmap 申請可執行記憶體、再把解密後位元組複製過去跳轉執行；這類行為在 Ghidra 假碼裡看起來像無意義的系統呼叫序列，必須配合 gdb 觀察實際的記憶體配置與權限變更，才能判斷哪一段才是真正的驗證邏輯。

還有反調試與加密 exe 疊加使用的情況。有些 crackme 會在解密前先檢查 ptrace 狀態、讀取 /proc/self/status 的 TracerPid、或量測指令執行時間，偵測到除錯器就中止解密或跳到假分支。面對這種疊加防護，分析順序很重要：先靜態找出反調試檢查與解密 stub 的位置，再決定是用 gdb 繞過檢查、用 Frida 直接 hook 解密函式，還是回到靜態分析推導解密後資料。無論哪條路徑，都要在隔離環境中進行，不下載、不傳播真實惡意樣本，也不尋找任何挑戰的密碼或 flag。

### 指令與工具

- file：確認檔案類型、架構（x86-64/ARM64）、是否 stripped 與動態連結資訊，決定 Ghidra 語言編譯器與 gdb 架構，作為第一步靜態偵察。
- readelf -h / readelf -S：檢視 ELF 檔頭與段區，找出入口點 (e_entry)、段區名稱與權限，留意可疑段名（例如 .upx0、.text1）或高 entropy 區段。
- objdump -h：補充檢視段區屬性與區段大小，對照 readelf 結果確認是否有異常區段。
- strings：從二進制中擷取可列印字串，對加密 exe 效果有限，但仍可找到 stub 殘留字串、錯誤訊息或加密庫符號，作為靜態分析線索而非答案。
- xxd / hexdump：檢視原始位元組，直接觀察加密區段特徵與密文分佈，驗證高 entropy 與雜訊狀態。
- Ghidra：匯入檔案並選正確語言編譯器，反組譯解密 stub 與 main，透過交叉引用追蹤 key 與緩衝區位址；將 gdb dump 出的解密後記憶體再匯入 Ghidra，做程式碼與資料的交叉參照。
- gdb：在隔離環境中執行程式，於解密 stub 結束處或關鍵比對之前設斷點，檢查暫存器、記憶體與堆疊，擷取解密後位元組；不重複 gdb 基本指令，直接針對加密 exe 應用。
- Frida Interceptor.attach：不修改檔案的前提下，於執行期攔截解密或比對函式，印出金鑰、輸入與解密後緩衝區內容，適用於快速驗證加密邏輯。
- objdump -d：反組譯可執行檔，尋找解密迴圈中的 XOR、ADD、位移等運算模式，確認 key 來源與資料流向。

### 作業

自己編譯練習：講義提供極簡 C 原始碼，編譯成純 Linux 可執行檔供 Ghidra 與 gdb 練習。程式將預期輸入以 XOR 加密儲存於二進制中，執行期由解密函式還原成明文緩衝區，再與使用者輸入做位元組比對，比對成功輸出「驗證通過」，否則輸出「驗證失敗」。讀者請自行編譯，用 Ghidra 找出解密 stub 與 key 傳遞方式，接著用 gdb 或 Frida hook 對應函式，擷取解密後緩衝區內容，作為候選輸入驗證程式。這個練習不提供密碼，目標是練習「靜態偵察段區 → 讀解密 stub → 動態擷取解密後資料 → 驗證輸入」完整流程，講義不提供任何挑戰密碼或 flag。

```c
#include <stdio.h>
#include <string.h>

#define PAYLOAD_LEN 16

static unsigned char encrypted[PAYLOAD_LEN] = {
    0x3a, 0x1f, 0x4c, 0x22, 0x5d, 0x0e, 0x71, 0x33,
    0x6b, 0x28, 0x17, 0x44, 0x59, 0x0a, 0x62, 0x1b
};
static const char XOR_KEY[] = "ctf-lab-31";

static void decrypt_payload(unsigned char *out) {
    size_t klen = strlen(XOR_KEY);
    for (size_t i = 0; i < PAYLOAD_LEN; i++) {
        out[i] = encrypted[i] ^ XOR_KEY[i % klen];
    }
}

int main(void) {
    char buf[128];
    unsigned char decrypted[PAYLOAD_LEN];

    decrypt_payload(decrypted);

    printf("輸入驗證碼：");
    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        return 1;
    }
    buf[strcspn(buf, "\n")] = '\0';

    if (strlen(buf) == PAYLOAD_LEN && memcmp(buf, decrypted, PAYLOAD_LEN) == 0) {
        printf("驗證通過\n");
    } else {
        printf("驗證失敗\n");
    }
    return 0;
}
```

編譯與使用建議：自行以 gcc 編譯成原生可執行檔（例如 gcc -o practice31 practice31.c），先用 file 與 readelf 確認架構、段區與入口點，再用 Ghidra 反組譯 main 與 decrypt_payload，找出 XOR 解密迴圈與 key 參數傳遞；接著用 gdb 在解密完成後設斷點，檢查 decrypted 緩衝區內容，或用 Frida Interceptor.attach 印出解密後位元組。練習步驟：自行編譯 → file/readelf 偵察 → Ghidra 讀解密 stub → gdb/Frida 擷取解密後資料 → 用擷取內容做為輸入驗證 → 在隔離環境驗證。講義不提供密碼，也不指定任何 crackmes.one / picoCTF 題目的 flag。

crackmes.one / picoCTF 對應題型：兩平台都有 Reverse 類題目，常見類型包含 packed binary（加密/壓縮 exe）、custom crypto（自訂加密比對）、self-modifying code（執行期解密後執行）與 general reversing。題目常混淆段區名稱、加入反調試檢查，或將關鍵資料加密儲存於 .rodata 執行期才解密。練習時應重複本課流程：file/readelf 偵察 → Ghidra 讀邏輯 → gdb 或 Frida hook 目標函式印出參數或擷取解密後資料 → 在隔離環境驗證。講義不指定任何題目的密碼或 flag，也不提供取得真實惡意樣本的方式。

### 分級提示

提示一方向：先用 file 與 readelf 確認段區名稱、權限與入口點，找出負責解密的函式與它在 main 中的呼叫位置；重點不是猜明文字串，而是在執行期擷取解密後的緩衝區，再拿去跟使用者輸入比對。

提示二關鍵指令：file ./practice31（檢視類型與架構）→ readelf -h ./practice31 與 readelf -S ./practice31（檢視入口點與段區）→ objdump -d ./practice31（尋找 XOR/迴圈模式）→ gdb ./practice31，於 decrypt_payload 結束處或 memcmp 之前設斷點，用 x/16bx &decrypted 查看解密後位元組；Frida 則用 Interceptor.attach 於 decrypt_payload，列印輸出緩衝區。

<details>
<summary>參考操作步驟（摺疊，僅說明步驟，不含挑戰密碼或 flag）</summary>
1. 用 file 與 readelf 確認 ELF 類型、架構、入口點、段區名稱與權限，留意可疑區段。
2. 以 Ghidra 匯入並選擇正確語言編譯器，反組譯 main，定位 decrypt_payload 呼叫與 XOR key 傳遞方式。
3. 確認解密迴圈：來源加密緩衝區、key 索引運算、目的解密緩衝區位址與長度。
4. 在隔離環境中啟動程式，用 gdb 於解密完成（目的緩衝區填滿）與 memcmp 之前設斷點。
5. 斷點命中時檢查暫存器與記憶體，將解密後緩衝區內容 dump 出來，或用 Frida hook 印出相同資訊作比對。
6. 將 dump 得到的位元組組裝成輸入，執行程式驗證，觀察是否輸出「驗證通過」。
7. 將靜態偵察結果、關鍵函式位址、解密邏輯、動態擷取內容與驗證結果整理成完整分析報告。
</details>

### 完成勾選

- [ ] 進階 Reverse 31 加密 exe 完整分析報告 已完成

---
[← 上一課：進階 Reverse 30 CTF 逆向題解題流程](lesson30.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 32 寫自己的 crackme →](lesson32.html)
