---
layout: page
title: "進階 Reverse 16：反除錯與對策"
---

### 概念講解

反除錯（Anti-debugging）是程式在執行期間主動偵測是否處於除錯器監控下，並根據結果改變行為，例如拒絕執行、崩潰、跳過驗證或偽造輸出。
基礎課（Lesson 30-36）已帶過 Ghidra 靜態反編譯與 gdb 動態除錯，本課不重複那些操作，而是針對「除錯器會如何暴露自己」以及「逆向者如何繞過」這兩側進行講解。
讀者已會用 gdb 下斷點與查看暫存器，因此不需再教「如何啟動 gdb」或「如何單步執行」。

反除錯的核心前提是：除錯器附加進程時，核心會留下痕跡，這些痕跡可以由被除錯程式自行檢查。
最常見的痕跡包括 /proc/self/status 中的 TracerPid 欄位、ptrace 呼叫的回傳值、以及除錯器附加後引發的訊號行為差異。
Linux 上程式可以呼叫 ptrace(PTRACE_TRACEME, 0, 1, 0) 自我宣告要被追蹤；若已有除錯器附加，此呼叫會失敗並回傳 -1，程式據此得知正被監控。
另外，除錯器單步執行時會產生訊號（如 SIGTRAP），程式若安裝訊號處理常式並檢查訊號來源，也能發現異常。

第一個常見誤解是「反除錯一定惡意」。
事實上反除錯本身只是防護技術，合法軟體常用於保護授權驗證、防止串聯破解或隱藏商業邏輯；CTF 題目則拿來當作障礙，讓解題者不能直接用 gdb 單步追蹤驗證邏輯。
本課只討論防禦概念與繞過對策，不提供惡意樣本取得方式，所有實驗請限於你自己編譯的程式，並在隔離環境中執行。

第二個常見誤解是「偵測到除錯器就無解」。
反除錯只是提高分析成本，而非絕對屏障。常見繞過方式包括用 LD_PRELOAD 攔截 ptrace 並固定回傳 0、用 gdb 的 catchsyscall 控制系統呼叫、或直接以 Ghidra 修改條件跳躍（patch）跳過偵測分支。
選擇哪種對策取決於題目使用的偵測手段，沒有單一銀彈。

第三個常見誤解是「時間檢測（timing check）不可靠」。
除錯器單步執行會讓指令間隔變長，程式可用 rdtsc 或 clock_gettime 測量關鍵區塊的執行時間，超過閾值則判定被除錯。
雖然系統負載會造成誤判，但配合多次取平均與較寬鬆閾值，在 CTF 題目中仍常有效；這也是為什麼純動態除錯有時會「走錯路徑」。

跟 CTF 的關係：進階逆向題目常在 flag 驗證前加入反除錯檢查，若偵測到 gdb 則直接印出錯誤或給出假 flag，讓單靠動態除錯的解題者卡住。
此時需切換到靜態分析（Ghidra）找出偵測函式與條件跳躍，再決定是用 LD_PRELOAD 偽造偵測結果、打補丁跳過檢查，還是改用不觸發 ptrace 的動態二進位分析工具。
掌握反除錯與對策，等於在「被程式感覺到被監控」時仍能繼續分析，對處理殼程式、加密驗證與防範篡改類題目特別重要。

### 指令與工具

gdb：動態除錯器，可下斷點、查看暫存器與修改記憶體，適合逐步觀察程式行為；本課不重教基礎操作，僅在「對策」情境下提及。

ptrace：Linux 核心提供的除錯與程序追蹤系統呼叫，除錯器附加進程與自我偵測都依賴它，程式可呼叫 ptrace(PTRACE_TRACEME) 檢查是否已有其他除錯器附加。

/proc/self/status：進程自身狀態檔案，其中 TracerPid 欄位非零表示當前被除錯器追蹤，程式可讀取此檔案進行偵測。

LD_PRELOAD：環境變數，強制載入自行編寫的共享函式庫，可攔截並替換 ptrace、strcmp 等庫函式，用來偽造反除錯偵測結果。

gdb set disable-randomization：關閉位址空間配置隨機化（ASLR），讓程式記憶體配置固定，方便靜態分析與動態除錯對照位址。

gdb catchsyscall：攔截特定系統呼叫（如 ptrace），可在程式呼叫偵測函式前暫停，檢查或修改其參數與回傳值。

Ghidra：靜態反編譯工具，用來找出反除錯函式、條件跳躍與假旗標邏輯，決定繞過策略；不在本課重教基本操作。

objdump / readelf：檢視二進位段落、匯入函式與符號表，確認程式是否連結 ptrace 或使用了特殊段落，協助判斷反除錯實作方式。

### 作業

下列練習請自行編譯後操作，不要在主機直接執行來源不明的二進位，請在虛擬機或容器等隔離環境中進行。所有程式碼僅供教學，請自行編譯，不要尋找或使用網路上的未知 crackme 樣本。

練習一：ptrace 自我偵測。編譯以下程式，它會呼叫 ptrace(PTRACE_TRACEME) 來判斷是否已被除錯器附加，偵測到時印出「Debugger detected」並結束，否則繼續驗證輸入。請觀察它在一般執行與 gdb 下的行為差異，並思考如何讓偵測失效。

```c
#include <stdio.h>
#include <string.h>
#include <sys/ptrace.h>

int main(void) {
    char input[64];
    if (ptrace(PTRACE_TRACEME, 0, 1, 0) == -1) {
        printf("Debugger detected\n");
        return 1;
    }
    printf("Enter code: ");
    fgets(input, sizeof(input), stdin);
    input[strcspn(input, "\n")] = 0;
    if (strcmp(input, "ctf16") == 0) {
        printf("Access granted\n");
    } else {
        printf("Access denied\n");
    }
    return 0;
}
```

練習二：TracerPid 檢查。編譯以下程式，它會讀取 /proc/self/status 並解析 TracerPid 欄位，非零則認為被除錯。請嘗試在不附加除錯器的情況下讓程式正常驗證，也嘗試用 gdb 附加後觀察 TracerPid 變化。

```c
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

static int is_debugged(void) {
    FILE *f = fopen("/proc/self/status", "r");
    if (!f) return 0;
    char line[256];
    while (fgets(line, sizeof(line), f)) {
        if (strncmp(line, "TracerPid:", 10) == 0) {
            int pid = atoi(line + 10);
            fclose(f);
            return pid != 0;
        }
    }
    fclose(f);
    return 0;
}

int main(void) {
    char input[64];
    if (is_debugged()) {
        printf("Debugger detected via /proc/self/status\n");
        return 1;
    }
    printf("Enter code: ");
    fgets(input, sizeof(input), stdin);
    input[strcspn(input, "\n")] = 0;
    if (strcmp(input, "ctf16") == 0) {
        printf("Access granted\n");
    } else {
        printf("Access denied\n");
    }
    return 0;
}
```

練習三：計時偵測。編譯以下程式，它會用 clock_gettime 測量一段固定運算的執行時間，超過閾值則判定被除錯單步。請觀察一般執行與在 gdb 單步下的時間差異，並思考這種偵測的誤判可能性。

```c
#include <stdio.h>
#include <string.h>
#include <time.h>

int main(void) {
    char input[64];
    struct timespec start, end;
    clock_gettime(CLOCK_MONOTONIC, &start);
    volatile unsigned long acc = 0;
    for (unsigned long i = 0; i < 100000000UL; i++) acc += i;
    clock_gettime(CLOCK_MONOTONIC, &end);
    long elapsed = (end.tv_sec - start.tv_sec) * 1000000000L + (end.tv_nsec - start.tv_nsec);
    if (elapsed > 200000000L) {
        printf("Timing check failed (possible debugger)\n");
        return 1;
    }
    printf("Enter code: ");
    fgets(input, sizeof(input), stdin);
    input[strcspn(input, "\n")] = 0;
    if (strcmp(input, "ctf16") == 0) {
        printf("Access granted\n");
    } else {
        printf("Access denied\n");
    }
    return 0;
}
```

對應題型：crackmes.one 上的 Anti-debug、Keygenme 與 Patchme 分類，以及 picoCTF 逆向類中出現的除錯偵測、假旗標與驗證繞過題目。這些題目通常不會給出明確密碼，重點在於識別反除錯檢查並選擇適當繞過方式。

### 分級提示

提示一（方向）：先用 Ghidra 找出程式中負責反除錯的函式與條件跳躍，確認它使用 ptrace、/proc/self/status 還是計時檢查，再決定繞過策略，不要直接猜輸入或暴力破解。

提示二（關鍵指令）：用 LD_PRELOAD 載入自行編寫的共享庫來攔截 ptrace 並固定回傳 0；或用 gdb 的 catchsyscall 攔截 ptrace 呼叫；也可直接在 Ghidra 中將條件跳躍指令改為無條件跳過偵測分支。

<details>
<summary>參考作答（點擊展開，不含挑戰密碼或 flag 答案）</summary>

練習一：程式在未被除錯時 ptrace(PTRACE_TRACEME) 會成功回傳 0，在 gdb 下則會失敗回傳 -1 並印出「Debugger detected」。可透過 LD_PRELOAD 攔截 ptrace 並固定回傳 0 讓偵測失效，或直接以 Ghidra 將條件分支改為跳過檢查。

練習二：/proc/self/status 的 TracerPid 欄位在無除錯器附加時為 0，在 gdb 下會顯示除錯器進程 ID。繞過方式同樣可用 LD_PRELOAD 偽造 fopen/fgets 回傳，或直接 patch 檢查邏輯，使程式視為未被除錯。

練習三：計時檢查會在 gdb 單步執行時顯著變長，超過 200ms 閾值則判定被除錯。一般直接執行通常遠低於此閾值；此偵測易受系統負載影響，屬於機率性防護，可透過降低偵測閾值在靜態分析階段直接跳過。

所有操作請限於你自己編譯的練習程式與隔離環境，不要嘗試附加到系統服務或來源不明的進程。
</details>

### 完成勾選

- [ ] 進階 Reverse 16 反除錯與對策 已完成

---

[← 上一課：進階 Reverse 15 strace 與 ltrace 追蹤](lesson15.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 17 常見殼辨識 →](lesson17.html)