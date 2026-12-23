---
layout: page
title: "進階 Reverse 23：Windows API 常用面"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反編譯視窗與 gdb 基本指令（break、step、print、x）。本章不重複講解 PE 段落、呼叫約定或工具安裝，直接進入 Windows API 在逆向中的常見面貌。練習程式請讀者自行編譯，講義僅提供原始碼切入點，不提供編譯指令或執行結果。

### 概念講解
Windows 程式幾乎不會「從零」自行實作所有功能。
絕大多數行為都透過呼叫作業系統提供的 API 完成，
例如建立視窗、讀寫檔案、連線網路、加解密、操作註冊表。
這表示逆向分析時，API 呼叫是程式行為最濃縮、
最可靠的線索之一，通常比逐條閱讀彙編更有效率。

常見誤解是以為「必須看完每一條彙編指令才算分析結束」。
實際上從匯入表（IAT）與呼叫目標就能快速定位關鍵功能：
看到 `CryptEncrypt` 就知道涉及加解密，
看到 `InternetConnect` 就知道有網路通訊，
看到 `CreateRemoteThread` 則要提防程式碼注入。
重點在於從 API 呼叫反推程式意圖，而非死記每條指令。

Windows API 按模組切分，常見的有 kernel32、user32、
advapi32、ws2_32、crypt32、shell32 等，
分別對應記憶體/檔案、視窗/訊息、註冊表/加密、
Socket 網路、憑證/密碼學、殼介面。
逆向時重點不在死記每個 API 參數，
而在識別「模組＋函數名」組合所代表的意圖，
例如 `VirtualAlloc` 加 `VirtualProtect`
常暗示 shellcode 執行或記憶體保護繞過。

CTF 逆向題目常把 flag 生成或驗證邏輯包在自訂函數裡，
但輸入、輸出、檔案讀寫、網路上報一定會經過 API，
這些切入點通常比暴力跑彙編更快。
進階題目會用動態載入（`LoadLibrary` + `GetProcAddress`）
或間接呼叫來藏匿 IAT，
此時不能只靠靜態匯入表，必須追蹤執行期解析的函數指標。

本課僅討論正當逆向與 CTF 練習。
惡意程式只講概念與隔離環境分析，
不提供真實樣本取得方式，
也不鼓勵在沒有隔離環境的情況下執行未知程式。

### 指令與工具
- `CALL [IAT]` / `CALL dword ptr [...]`：透過匯入位址表呼叫 API，靜態分析最常見的切入點，能直接看出程式依賴哪些 DLL 與函數。
- `LoadLibrary` / `GetProcAddress`：動態載入 DLL 與解析函數位址，常見於藏匿 API 呼叫或載入外掛，需追蹤執行期的函數指標。
- `GetProcAddress` 回傳值被存入暫存器後再 `CALL`：間接呼叫模式，靜態分析難以直接對應 API 名稱，需配合動態調試。
- Ghidra：匯入表視窗與函數簽名識別，可自動標記 API 參數型別與回傳值，適合快速掃描可疑 API。
- PE-bear / PEiD：檢視 PE 的 DLL 依賴與匯入函數清單，無需執行即可看出程式使用了哪些 API 模組。
- x64dbg：在 API 入口處下斷點（Breakpoint on API），觀察呼叫前的參數與呼叫後的回傳值，適合追蹤加解密金鑰或網路資料。
- API Monitor：監視程式執行期的 API 呼叫與參數，適合行為層級分析，不需懂彙編也能看出程式做了什麼。
- `dumpbin /imports` 或 `objdump -p`：列出 PE 匯入表，靜態掃描 API 依賴，適合初步判斷題目涉及檔案、網路或密碼學。

### 作業
下列練習程式請讀者自行編譯與分析，講義僅提供原始碼切入點，不給出密碼或 flag。對應題型可在 crackmes.one 或 picoCTF 尋找「API 切入」、「匯入表分析」、「動態載入」、「加解密驗證」相關題目練習。

```c
#include <windows.h>
#include <stdio.h>

int main(void) {
    char input[64] = {0};
    printf("輸入金鑰：");
    scanf("%63s", input);
    if (MessageBoxA(NULL, input, "驗證", MB_OK) == IDOK) {
        printf("MessageBox 顯示你的輸入\n");
    }
    return 0;
}
```

```c
#include <windows.h>
#include <wincrypt.h>
#pragma comment(lib, "crypt32.lib")

int main(void) {
    HCRYPTPROV hProv = 0;
    HCRYPTHASH hHash = 0;
    BYTE rgbHash[16];
    DWORD dwLen = 16;
    if (CryptAcquireContext(&hProv, NULL, NULL, PROV_RSA_FULL, CRYPT_VERIFYCONTEXT) &&
        CryptCreateHash(hProv, CALG_MD5, 0, 0, &hHash)) {
        CryptHashData(hHash, (BYTE *)"ctf-course", 10, 0);
        CryptGetHashParam(hHash, HP_HASHVAL, rgbHash, &dwLen, 0);
        printf("雜湊長度：%u\n", dwLen);
        CryptDestroyHash(hHash);
        CryptReleaseContext(hProv, 0);
    }
    return 0;
}
```

```c
#include <windows.h>
#include <stdio.h>

int main(void) {
    HANDLE hFile = CreateFileA("flag.txt", GENERIC_READ, 0, NULL, OPEN_EXISTING,
                               FILE_ATTRIBUTE_NORMAL, NULL);
    if (hFile == INVALID_HANDLE_VALUE) {
        printf("無法開啟 flag.txt\n");
        return 1;
    }
    char buf[256] = {0};
    DWORD read = 0;
    ReadFile(hFile, buf, sizeof(buf) - 1, &read, NULL);
    CloseHandle(hFile);
    printf("讀取 %u 個位元組\n", read);
    return 0;
}
```

### 分級提示
- 提示一方向：先從匯入表或 `GetProcAddress` 找出程式用了哪些 API，再根據 API 意圖（檔案、網路、加密）縮小關鍵函數範圍。
- 提示二關鍵指令：Ghidra 開啟「Imports」窗口檢視匯入函數；x64dbg 用 `bp` 在 API 入口下斷點，觀察參數與回傳值。
<details>
<summary>參考作答（方法說明，不含密碼或 flag）</summary>
先靜態檢視 PE 匯入表，標記可疑 API；若發現動態載入，追蹤 `GetProcAddress` 回傳的函數指標並下斷點；根據 API 參數與回傳值反推邏輯分支，找到驗證或解密的關鍵點。這裡不給出任何挑戰密碼或 flag。
</details>

### 完成勾選
- [ ] 進階 Reverse 23 Windows API 常用面 已完成

---
[← 上一課：進階 Reverse 22 PE 格式深入](lesson22.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 24 x64dbg 實作 →](lesson24.html)
