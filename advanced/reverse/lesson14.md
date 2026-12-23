---
layout: page
title: "進階 Reverse 14：Frida 動態插樁"
---

### 概念講解

基礎課（Lesson 30-36）已帶過 Ghidra 靜態反編譯與 gdb 動態除錯，本課不重複那些操作。這裡要討論的是「不重新編譯、不修改二進位檔案、在程式執行中直接改變行為」的動態插樁（dynamic instrumentation）。Frida 是一個可在執行期間附加到進程、掛勾（hook）函式、讀寫記憶體、甚至替換函式實作的工具組，適合你已經從靜態分析找到關鍵函式，卻不想一個個下 gdb 斷點手動繞過的情境。

「為什麼用 Frida 而不是 gdb」是首要問題。gdb 適合暫停程式、檢查暫存器、單步執行，但每次斷點都需要手動介入，適合一次性觀察。Frida 則可以寫成可重複的腳本，自動在目標函式進入與退出時印出參數、修改回傳值、或攔截網路與檔案呼叫，適合需要大量重複測試或自動化繞過的 CTF 題目。Frida 也不需要原始碼，對 stripped 二進位一樣可用，只要能附加到進程即可。

第一個常見誤解是「Frida 只是另一個除錯器」。事實上 Frida 的核心是插樁框架，不是除錯器：它不一定會暫停程式，而是在目標地址插入跳轉，執行你的 JavaScript 處理後再回到原程式，對時序與偵測影響相對較小。不過現代防除錯仍可偵測 Frida 的存在（例如檢查 `/proc/self/maps` 是否有 frida-gadget、檢查執行緒名稱），所以在有反除錯的題目中，單純 `frida -f` 附加可能會被偵測並退出，這時需搭配 `frida-gadget` 編譯進目標、或用 `FRIDA_GADGET_ID` 與混淆手法降低偵測機率，這在隔離環境中測試即可，不涉及真實惡意樣本。

第二個誤解是「用 Frida 必須 root 或越獄」。在桌面 Linux 上，只要目標進程是你自己擁有的、或你有 ptrace 權限，就能直接 `frida -p <pid>` 附加；Android/iOS 的遠端除錯才需要 root 或越獄，並通常需先在裝置上跑 frida-server。本課以 Linux 桌面二進位為例，讀者自行編譯練習程式並在本機虛擬機或容器中操作，即可避免權限問題，也無需取得任何未知樣本。

第三個誤解是「插樁會讓程式變慢到無法測試」。Frida 的開銷主要在 JavaScript 與原生之間的邊界切換，對少數關鍵函式掛勾幾乎無感；若你掛勾的是每秒被呼叫數千次的熱路徑，才會明顯影響時序。CTF 題目通常只關心少數幾個驗證函式，效能不是瓶頸。

跟 CTF 的關係：逆向題目經常出現「輸入後經過多層編碼再比較」、「金鑰派生函式呼叫次數異常」、「序號與硬體綁定」、「防除錯後才解密 flag」等情況。這些題目的關鍵往往不在靜態偽代碼能直接讀出的字串，而在執行期間的記憶體狀態與函式呼叫順序。用 Frida 掛勾加解密函式、印出解密後的緩衝區、或直接修改比較函式的回傳值，能大幅縮短解題時間。掌握動態插樁，等於掌握「在執行中觀察與改寫行為」的進階思維，這對處理混淆、加密與抗除錯題目尤其有用。

### 指令與工具

frida-tools：包含 frida、frida-trace、frida-discover 等命令列工具，用來附加進程、列出模組、執行插樁腳本。

frida（Python 套件）：用 Python 撰寫較複雜的插樁邏輯，可搭配 Ghidra 得到的函式名稱或位址，寫出可重複執行的 hook 腳本。

frida-server：需在目標機器上執行的伺服器，供 frida 遠端附加；本課以 Linux 本機自行編譯的練習程式為例，通常直接以本機權限附加，不一定需要 frida-server。

frida-trace：自動掛勵指定函式並印出呼叫與回傳值，適合快速探索未知函式的行為，無需事先寫腳本即可觀察參數。

frida-gadget：可編譯進目標二進位的共享函式庫，用於在受嚴格防除錯或權限限制的環境中讓 frida 附加，適合進階繞過場景。

r2frida：radare2 與 Frida 的整合，適合在同一介面完成靜態分析與動態掛勵，適合已熟悉 radare2 的讀者。

Objection：基於 Frida 的行動裝置探索工具，僅於概念層面提及，本課以 Linux 桌面二進位為主，不涉及真實裝置或樣本取得。

### 作業

下列練習請自行編譯後操作，不要在主機直接執行來源不明的二進位，請在虛擬機或容器等隔離環境中進行。所有程式碼僅供教學，請自行編譯，不要尋找或使用網路上的未知 crackme 樣本。

練習一：加解密函式掛勵。編譯以下程式，它會將輸入經過一個自訂的 `obfuscate` 函式處理後與預期值比較。用 frida-trace 掛勵 `obfuscate`，觀察輸入與輸出的關係，再用 frida 腳本直接印出處理後的緩衝區內容。

```c
#include <stdio.h>
#include <string.h>

static unsigned char obfuscate(unsigned char c) {
    return c ^ 0x5A;
}

int main(void) {
    char buf[64];
    printf("Enter code: ");
    fgets(buf, sizeof(buf), stdin);
    buf[strcspn(buf, "\n")] = 0;
    unsigned char out[64] = {0};
    for (int i = 0; buf[i]; i++) {
        out[i] = obfuscate(buf[i]);
    }
    unsigned char expect[] = {0x1F, 0x2E, 0x3D, 0x4C, 0x5B, 0x6A, 0x00};
    if (memcmp(out, expect, strlen((char*)expect)) == 0) {
        printf("Access granted\n");
    } else {
        printf("Access denied\n");
    }
    return 0;
}
```

練習二：序號比較回傳修改。編譯以下程式，用 Frida 將 `strcmp` 的回傳值強制改為 0，或直接掛勵 `check_license` 讓它永遠回傳 1，使任意輸入皆通過。

```c
#include <stdio.h>
#include <string.h>

int check_license(const char *key) {
    if (strcmp(key, "LICENSE-KEY") == 0) {
        return 1;
    }
    return 0;
}

int main(void) {
    char buf[64];
    printf("Enter license: ");
    fgets(buf, sizeof(buf), stdin);
    buf[strcspn(buf, "\n")] = 0;
    if (check_license(buf)) {
        printf("License valid\n");
    } else {
        printf("License invalid\n");
    }
    return 0;
}
```

練習三：防除錯繞過。編譯以下程式，它會用 `ptrace` 偵測是否被除錯器附加，若偵測到則直接退出。用 Frida 掛勵 `ptrace` 並修改其回傳值，讓程式誤以為未被偵測而繼續執行，請在隔離環境中操作。

```c
#include <stdio.h>
#include <sys/ptrace.h>

int main(void) {
    if (ptrace(PTRACE_TRACEME, 0, 1, 0) == -1) {
        printf("Debugger detected, exiting.\n");
        return 1;
    }
    printf("Hello from debugged process\n");
    return 0;
}
```

對應題型：crackmes.one 上的「Keygenme」「Patchme」「Anti-debug」分類，以及 picoCTF 逆向類中出現的 licence 檢查、序號驗證與防除錯題目。這些題目通常不會給出明確密碼，重點在於執行期間掛勵關鍵函式並改寫行為。

### 分級提示

提示一（方向）：先用 Ghidra 或 objdump 找到要掛勵的函式名稱，再用 frida-trace 確認呼叫順序與參數，不要直接猜輸入或暴力破解。

提示二（關鍵指令）：用 `frida-trace -i 'strcmp' ./practice` 掛勵 strcmp 並觀察呼叫；用 `frida -f ./practice -l hook.js` 附加並載入自訂 JavaScript 腳本來修改回傳值或印出緩衝區。

<details>
<summary>參考作答（點擊展開，不含挑戰密碼或 flag 答案）</summary>

練習一：用 `frida-trace -i 'obfuscate' ./practice` 觀察每個字元經過 XOR 後的輸出，再用 frida 腳本在 `obfuscate` 退出時讀取回傳值並印出，即可推還輸入與輸出的對應關係，不需猜出完整字串。

練習二：在 `strcmp` 退出時用 frida 將回傳寄存器（x86_64 為 rax、x86 為 eax）強制設為 0，或掛勵 `check_license` 直接讓它立即回傳 1，使 `main` 中的條件分支永遠走向通過路徑。

練習三：`ptrace(PTRACE_TRACEME, ...)` 在被除錯器附加時會回傳 -1，掛勵 `ptrace` 並將其回傳值強制改為 0，或直接將 `ptrace` 呼叫本身略過，使程式誤以為未被偵測而繼續執行。

所有操作請限於你自己編譯的練習程式與隔離環境，不要嘗試附加到系統服務或來源不明的進程。
</details>

### 完成勾選

- [ ] 進階 Reverse 14 Frida 動態插樁 已完成

---

[← 上一課：進階 Reverse 13 Patch 與繞過檢查](lesson13.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 15 strace 與 ltrace 追蹤 →](lesson15.html)
