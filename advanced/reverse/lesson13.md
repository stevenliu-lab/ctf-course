---
layout: page
title: "進階 Reverse 13：Patch 與繞過檢查"
---

### 概念講解

基礎課（Lesson 30-36）已帶過如何用 Ghidra 找到檢查邏輯、如何用 gdb 下斷點觀察執行，本課不重複那些操作。這裡要討論的是「找到檢查之後該怎麼做」：當程式裡有序號驗證、 licence 檢查、抗偵測、或只對特定條件開放的分支時，單純讀偽代碼並不等於能通過，你必須決定是修改執行流程、還是直接把檢查拔掉。

「Patch」的本質是對二進位檔或記憶體做最小變更，改變程式的行為而不重新編譯。常見手法包括把條件跳躍改為無條件跳躍（例如 je → jmp 或 nop）、把比較指令換成永遠成立的形式、直接將回傳值設為成功、或把關鍵函式呼叫換成 nop。記憶體層面的 patch 只在當次執行有效，重新啟動就失效；檔案層面的 patch 則會持續影響之後每一次執行，兩者適用場景不同。

第一個常見誤解是「patch 就是用十六進位編輯器亂改幾個位元組」。實際上你必須先理解被改指令的語意：把 `test eax, eax` 改成 `nop` 跟把 `cmp eax, 0` 改成 `nop` 的效果完全不同，錯誤 patch 反而會讓程式 crash 或產出錯誤結果。 patch 前一定要反組譯確認指令長度與操作元，確保不會破壞對齊或誤入中途指令。

第二個誤解是「找到正確密碼就不用 patch」。在 CTF 逆向題目中，有時密碼是動態產生的、與主機名、時間或硬體序號綁定，根本無法事先得知；這時與其暴力破解，不如直接 patch 掉比較分支，讓任何輸入都通過。 patch 與找密碼是兩種並行的繞過策略，視題目而選。

第三個誤解是「antidebug 檢查不能繞過」。程式可能會呼叫 `ptrace` 檢查是否被除錯、偵測單步陷阱、或比較執行時間，但這些檢查本身也是可以被 patch 掉的指令。把 `ptrace` 的回傳值強行設為 0、或把偵測到除錯器後的退出分支 nop 掉，都是常見做法。在隔離環境（如虛擬機或容器）中進行，避免將未知二進位在主機直接執行。

跟 CTF 的關係：逆向與 pwn 題目經常出現「只對管理員開放的 flag 輸出函式」、「序號驗證」、「授權檢查」或「防除錯保護」。這些題目的核心往往不是找出某個字串，而是找到那幾個決定通過與否的條件跳躍，再決定要不要 patch 繞過。掌握 patch 與繞過檢查，等於掌握了「不必理解全部邏輯，只要改掉關鍵分支」的進階思維，這在時限賽中能大幅縮短解題時間。

### 指令與工具

objdump -d：將二進位反組譯為組合語言，找到條件跳躍與比較指令的位址與機器碼，是 patch 前的首要步驟。

readelf / nm：檢查區段、符號與位址配置，確認要 patch 的位置落在 `.text` 可執行區段，並判斷是否 stripped 或開啟 PIE。

xxd / hexedit：十六進位檢視器與編輯器，用來直接修改二進位位元組（檔案層面 patch），適合小規模位元組替換。

gdb：動態除錯器，可在執行期間讀寫記憶體、修改暫存器、改變 EIP/RIP 流程，適合記憶體層面暫時性 patch 與驗證修改後的行為。

Ghidra：靜態反編譯平台，用來確認被 patch 指令的原始語意與周邊邏輯，避免盲目改錯位址。

patchelf：修改 ELF 的動態連結子、 RPATH 或Interpreter 等檔案層面資訊，常用於調整執行環境而非邏輯 patch。

LIEF（Python 庫）：程式化解析與修改 ELF/PE/MachO，可自動產生 patch 後的二進位，適合較大規模或需保持結構完整的修改。

radare2 / r2：集反組譯、除錯、二進位編輯於一體的工具，適合在同一介面完成找位址與 patch 的動作。

### 作業

下列練習請自行編譯後操作，不要在主機直接執行來源不明的二進位，請在虛擬機或容器等隔離環境中進行。

練習一：序號檢查繞過。編譯以下程式，觀察 `check_serial` 裡的比較，將決定通過與否的條件跳躍改為永遠成立，讓任意輸入都能印出「Valid」。

```c
#include <stdio.h>
#include <string.h>

int check_serial(const char *s) {
    if (strcmp(s, "CTF-SECRET") == 0) {
        return 1;
    }
    return 0;
}

int main() {
    char buf[64];
    printf("Enter serial: ");
    fgets(buf, sizeof(buf), stdin);
    buf[strcspn(buf, "\n")] = 0;
    if (check_serial(buf)) {
        printf("Valid\n");
    } else {
        printf("Invalid\n");
    }
    return 0;
}
```

練習二：管理員旗標繞過。編譯以下程式，將 `is_admin` 的回傳值強制設為 1，或把主程式中的 `if (is_admin())` 分支 patch 掉，讓非管理員也能看到 flag 區塊。

```c
#include <stdio.h>

int is_admin(void) {
    /* 模擬讀取設定檔或環境變數後的判斷 */
    return 0;
}

void show_flag(void) {
    printf("FLAG_AREA_ACCESS_GRANTED\n");
}

int main(void) {
    if (is_admin()) {
        show_flag();
    } else {
        printf("Access denied\n");
    }
    return 0;
}
```

練習三：抗除錯檢查繞過。編譯以下程式，它會用 `ptrace` 偵測是否被除錯器附加，若偵測到則直接退出。在隔離環境中找到該檢查並 patch 掉，讓程式在 gdb 下也能正常執行。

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

對應題型：crackmes.one 上的「Keygenme」「Patchme」「Anti-debug」分類，以及 picoCTF 逆向類中出現的 licence 檢查、序號驗證與防除錯題目。這些題目通常不會給出明確密碼，重點在於找到並繞過關鍵檢查分支。

### 分級提示

提示一（方向）：不要先去猜密碼或暴力破解，先用 Ghidra 或 objdump 找到決定「通過/拒絕」的條件跳躍指令，再判斷該把它改成 jmp、nop，還是直接修改回傳值。

提示二（關鍵指令）：用 `objdump -d` 反組譯找到條件跳轉位址；用 `gdb` 的 `set *(unsigned char*)<addr> = <byte>` 在記憶體中暫時 patch 驗證；若要持久修改，用 `xxd` 或 `hexedit` 直接編輯二進位檔案的對應位元組。

<details>
<summary>參考作答（點擊展開，不含挑戰密碼或 flag 答案）</summary>

練習一：在 `check_serial` 找到 `strcmp` 回傳後的條件跳躍（例如 `test eax, eax` 跟隨的 `je`/`jne`），將該跳躍改為無條件跳往成功分支，或把 `return 0` 前的比較結果強制設為非零，使任意輸入皆回傳 1。

練習二：`is_admin` 固定回傳 0，可在 `main` 把 `if (is_admin())` 對應的條件跳躍 nop 掉，或直接修改 `is_admin` 的機器碼讓它立即 `mov eax, 1; ret`，使 `show_flag` 一定會被呼叫。

練習三：`ptrace(PTRACE_TRACEME, ...)` 在被除錯器附加時會回傳 -1，找到檢查其回傳值的條件分支並將其跳過（nop），或將 `ptrace` 呼叫本身 nop 掉，使程式誤以為未被偵測而繼續執行。

所有修改請先在 gdb 中以記憶體 patch 驗證行為正確，再決定是否寫回二進位檔案；操作請限於你自己編譯的練習程式與隔離環境。
</details>

### 完成勾選

- [ ] 進階 Reverse 13 Patch 與繞過檢查 已完成

---

[← 上一課：進階 Reverse 12 gdb 進階與 pwndbg](lesson12.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 14 Frida 動態插樁 →](lesson14.html)
