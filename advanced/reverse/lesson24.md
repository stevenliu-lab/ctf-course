---
layout: page
title: "進階 Reverse 24：x64dbg 實作"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本除錯（break、step、print、x）。本章不重複講解彙編基礎、PE 格式或工具安裝，直接進入 x64dbg 在 Windows 可執行檔逆向中的實際操作流程。練習程式請讀者自行編譯，講義僅提供原始碼切入點，不提供編譯指令或執行結果。

### 概念講解

x64dbg 是 Windows 平台上最常用的使用者層級圖形化除錯器，專為 64 位元 x86 架構設計，介面以視窗區塊呈現 CPU 彙編、記憶體堆疊、註冊值與模組對照表。與 gdb 的指令列操作不同，x64dbg 讓分析者直接看到指令執行前後的記憶體變化，對快速定位條件跳轉、字串比對與驗證邏輯的 crackmes 與 reverse 題目特別有效。

常見誤解是以為 x64dbg 能「自動找出 flag」或自動還原加殼程式。實際上 x64dbg 只是觀察執行期狀態的工具，邏輯分析與解密還原仍需分析者自行完成。另一個誤解是以為必須單步執行每一條指令，進階分析應優先設定斷點於關鍵 API 呼叫（如 MessageBoxA、strcmp、CryptEncrypt）或已知位址，再觀察堆疊參數與返回值，避免在無關程式碼中浪費時間。

跟 CTF 的關係：許多逆向關卡的驗證邏輯以條件分支（je、jne、test、cmp）決定輸入是否正確，x64dbg 可在分支指令處下斷點，檢查比對前的兩個運算元，直接推導出正確輸入條件。出題者常用反除錯技巧（如 IsDebuggerPresent、CheckRemoteDebuggerPresent、偵測單步陷阱）來阻礙除錯器附加，進階題目則可能透過反彙編陷阱、自我修改程式碼或加殼來隱藏關鍵邏輯，此時需配合 Ghidra 靜態分析與 x64dbg 動態觀察互補使用。

在 CTF 環境中，x64dbg 最常扮演的角色是「驗證邏輯逆推」：找到比較輸入與預期值的指令，觀察堆疊上傳入的字串指標，記錄關鍵常數與跳轉位址，最後在 Ghidra 中確認完整流程。不要嘗試在 x64dbg 中直接修改程式碼繞過驗證作為正式解法，應以理解驗證邏輯並獨立推導輸入為目標。

惡意程式分析也會使用除錯器觀察行為，但本課僅講概念與隔離環境，不提供真實惡意樣本取得方式，所有練習皆以讀者自編譯的乾淨 C 程式為主，並在虛擬機或沙盒中執行。

### 指令與工具

- x64dbg（x64dbg.exe / x32dbg.exe）：Windows 使用者層級圖形化除錯器，支援 x64 與 x86 架構，可載入 PE 可執行檔並觀察彙編、註冊、記憶體與呼叫堆疊，適合 CTF 逆向與合法軟體分析。
- CPU 視窗：顯示目前執行指令、彙編碼與對應位址，是設定斷點與單步執行的主要區域。
- 註冊視窗：顯示 RAX、RIP、EFLAGS 等 CPU 註冊值，條件分支結果會反映在 EFLAGS 的零旗（ZF）等旗標上。
- 堆疊視窗：顯示 RSP 指向的記憶體內容，可觀察函數參數、返回位址與區域變數。
- 記憶體視窗（Dump）：以十六進位與 ASCII 並排顯示指定位址的記憶體，適合尋找字串、常數與輸入緩衝區。
- 模組視窗：列出載入的 DLL 與其基址區間，可快速確認 API 呼叫屬於哪個模組。
- 參考（Reference）視窗：顯示呼叫堆疊與參數，方便追蹤函數呼叫關係與 API 傳入值。
- 斷點（Breakpoint）：在指令位址設定中斷點，執行至該處時暫停，可檢查註冊與記憶體狀態。
- 條件斷點：僅在指定條件成立時觸發，適合在迴圈中特定計數或字串內容時暫停。
- 硬體斷點：針對記憶體讀寫與執行設定，可偵測特定位址被修改的時機，不受單步陷阱干擾。
- 追蹤到返回（Step Over / Step Into / Step Out）：分別執行下一條指令、進入函數呼叫、跳出目前函數，控制執行流程細節。
- 修改註冊與記憶體：可在暫停時手動更改 EFLAGS 旗標或記憶體內容，用於測試分支跳轉行為（僅供學習觀察，非正式解法）。

### 作業

請自行編譯以下練習程式，並在隔離環境中嘗試分析，不提供密碼或 flag：

練習 A：條件分支與字串比對。將下列 C 程式自行修改 expected 與驗證條件（避免放入真實的 flag 或密碼），再編譯成 Windows PE 可執行檔，用 x64dbg 載入並觀察 strcmp 比對前後的堆疊內容與 EFLAGS 零旗變化。

```c
/* branch_verify_practice.c - 條件分支逆向練習，請自行修改 expected 與驗證條件
 * 避免放入真實的 flag 或密碼，僅供本地學習分析
 */

#include <stdio.h>
#include <string.h>

#define EXPECTED "practice-key"

static int verify(const char *input) {
    if (input == NULL) {
        return 0;
    }
    return strcmp(input, EXPECTED) == 0;
}

int main(void) {
    char buf[64];
    printf("Enter key: ");
    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        return 1;
    }
    buf[strcspn(buf, "\n")] = 0;
    if (verify(buf)) {
        printf("Accepted.\n");
        return 0;
    }
    printf("Rejected.\n");
    return 1;
}
```

練習 B：多層驗證與整數比較。自行編寫含多個 if-else 條件的驗證程式（例如先檢查輸入長度，再比對特定整數或字元），編譯後用 x64dbg 在每個條件分支指令處下斷點，觀察 cmp 與 je/jne 的執行順序。

練習 C：API 呼叫觀察。自行編寫呼叫 MessageBoxA 或 GetDlgItemTextA 等 Windows API 的簡單程式，編譯後用 x64dbg 在 API 呼叫位址下斷點，檢查堆疊上的參數傳遞與返回值。

編譯命令範例（讀者依環境自行調整，需 MinGW 或 MSVC）：`gcc -o branch_verify_practice.exe branch_verify_practice.c`。

分析建議：
1. 用 x64dbg 載入自編譯的可執行檔，在 CPU 視窗找到 main 與 verify 函數入口。
2. 在 strcmp 呼叫與條件跳轉指令（je/jne）處設定斷點，執行至斷點後檢查堆疊參數與 EFLAGS 零旗。
3. 在記憶體視窗觀察輸入緩衝區與 EXPECTED 字串的位置，確認比對邏輯。
4. 對照 Ghidra 靜態反組譯結果，確認跳轉位址與分支條件。

對應題型：crackmes.one 上標註「keygenme」、「serial」、「condition」、「x64dbg」的逆向關卡，以及 picoCTF Reverse Engineering 中的 Windows 二進位驗證題目。這類題目常以條件分支驗證輸入、串聯多層檢查或使用反除錯偵測，單純 `strings` 往往抓不到完整邏輯。題目不給定密碼，請以 x64dbg 動態觀察條件分支與字串比對作為切入點。

### 分級提示

提示一方向：先用 x64dbg 載入自編譯程式，在 CPU 視窗找到驗證函數與條件跳轉指令，於跳轉指令前設定斷點，執行後檢查 cmp 的兩個運算元與 EFLAGS 零旗，推導分支條件。

提示二關鍵指令：使用「斷點」在 strcmp 呼叫與 je/jne 指令位址設定中斷，使用「堆疊視窗」檢查傳入的字串指標，使用「記憶體視窗」查看比對字串內容，使用「單步執行」觀察分支跳轉結果。

<details>
<summary>參考作答（摺疊，不含任何挑戰密碼或 flag 答案）</summary>
1. 用 x64dbg 載入自編譯的可執行檔，在 CPU 視窗定位 main 與 verify 函數。
2. 在 strcmp 與條件跳轉指令（je/jne）處設定斷點，輸入任意字串執行至斷點。
3. 檢查堆疊視窗上的字串指標，在記憶體視窗確認兩個比對字串的內容與位址。
4. 觀察 EFLAGS 零旗（ZF）在 cmp 後的狀態，判斷 je 或 jne 是否會跳轉。
5. 對照 Ghidra 靜態反組譯，確認跳轉目標位址與驗證通過與失敗的分支。
6. 若遇到反除錯偵測，確認程式是否呼叫 IsDebuggerPresent，並在隔離環境中觀察其返回值。
7. 整個過程請在虛擬機或隔離環境中進行，不接觸不明來源的真實惡意樣本，不將自編譯練習檔案上傳至公開雲端。
</details>

### 完成勾選

- [ ] 進階 Reverse 24 x64dbg 實作 已完成

---
[← 上一課：進階 Reverse 23 Windows API 常用面](lesson23.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 25 惡意程式分析概念 →](lesson25.html)
