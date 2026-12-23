---
layout: page
title: "進階 Reverse 15：strace 與 ltrace 追蹤"
---

### 概念講解

基礎課（Lesson 30-36）已帶過 Ghidra 靜態反編譯與 gdb 動態除錯，本課不重複那些操作。
這裡要討論的是系統呼叫與函式庫呼叫的執行期間追蹤。
strace 記錄程式與作業系統核心之間的介面，ltrace 則記錄動態連結函式庫的呼叫。
兩者都不需要原始碼，也不需要重新編譯，適合你已從靜態分析找到可疑行為，卻想在不暫停程式的情況下確認它到底呼叫了什麼檔案、網路端點或加密函式。

「為什麼不用 gdb 均斷點」是首要問題。
gdb 適合檢查暫存器、單步執行與修改記憶體，但每次斷點都要手動介入，對大量重複呼叫的系統函式非常低效。
strace 與 ltrace 則會自動攔截並印出每一次呼叫的參數與回傳值，適合觀察檔案讀寫、網路連線、環境變數或加解密庫函式的使用模式。
特別適合 CTF 逆向題目中「輸入後寫入暫存檔」、「連線到伺服器取得金鑰」或「呼叫 libc 加密函式」的情境。
兩者的優勢在於自動化與全域可見，而非單點斷點。

第一個常見誤解是「strace 與 ltrace 能看見程式內部的所有計算」。
事實上 strace 只看到系統呼叫層級（open、read、write、socket、mmap 等），ltrace 只看到動態庫函式層級（strcmp、malloc、printf、EVP_* 等）。
程式內部的純運算、迴圈與區域變數變化都看不到。
這意味著如果題目完全在記憶體中做運算不碰外部介面，這兩個工具幾乎無所獲，這時仍需回到 gdb 與 Ghidra。
追蹤工具是外部觀察，不是內部偵測。

第二個誤解是「輸出越多越好」。
strace 預設會印出每一次系統呼叫，包含大量無關的初始化與動態載入，訊噪比很低。
正確做法是用 `-e trace=` 只抓感興趣的呼叫類別，或用 `-e inject=` 模擬失敗回傳來測試錯誤路徑。
ltrace 則可用 `-e` 指定函式名稱，避免被 libc 內部呼叫淹沒。
CTF 解題時應先由靜態分析鎖定關鍵函式，再決定追蹤哪些系統呼叫或庫函式，盲目全量追蹤反而掩蓋關鍵訊息。

第三個誤解是「追蹤工具一定會觸發防除錯」。
strace 與 ltrace 內部使用 ptrace 附加進程，確實可能被檢查 `/proc/self/status` 的 TracerPid 或呼叫 ptrace(PTRACE_TRACEME) 的程式偵測出，但許多較舊或較簡單的 crackme 不會這麼做。
偵測到時可嘗試搭配 LD_PRELOAD 與自行實作的偽函式，或在隔離的虛擬機中操作。
本課不涉及取得或分析真實惡意樣本，所有練習皆限於讀者自己編譯的程式。惡意程式分析只在概念層提及，強調隔離環境。

跟 CTF 的關係：逆向題目經常隱藏 flag 生成邏輯於外部呼叫中，例如讀取 `/etc/passwd` 比對使用者、呼叫 `crypt` 與預期雜湊比較、連線到固定 port 接收金鑰、或用 `mkstemp` 寫入臨時檔再刪除。
strace 能讓你直接看到這些檔案路徑與網路行為，ltrace 能讓你看到加解密庫函式的參數與回傳，兩者合用常能在不完全理解邏輯的前提下繞過驗證或提取關鍵資訊。
掌握執行期間追蹤，等於掌握「從外部介面反推內部行為」的進階思維，對處理加密、網路與檔案操作類逆向題目特別有用。

### 指令與工具

strace：追蹤系統呼叫與訊號，預設印出每次呼叫的名稱、參數與回傳值，適合確認程式存取了哪些檔案、裝置或網路資源。

strace -e trace=：只追蹤指定類別的系統呼叫，例如 file、network、process、memory、signal，降低雜訊並聚焦關鍵行為。

strace -o：將追蹤結果輸出到檔案而非終端，適合呼叫次數極多時稍後以 grep 檢查特定路徑或位址。

strace -p：附加到已執行中的進程 ID，適合觀察背景程式或 daemon 的即時行為。

ltrace：追蹤動態連結函式庫呼叫，印出參數與回傳值，適合觀察 strcmp、malloc、printf、openssl 加密函式等 libc 與第三方庫的使用情況。

ltrace -e：只追蹤指定的庫函式名稱，例如 strcmp 或 EVP_DecryptFinal_ex，避免被 libc 內部大量呼叫淹沒。

ltrace -S：同時顯示系統呼叫，等於把 strace 與 ltrace 合併在一個輸出中查看。

LD_PRELOAD：載入自行編寫的共享函式庫來攔截並替換庫函式，適合在無法使用 ptrace 的受限環境中模擬追蹤或修改回傳值。

### 作業

下列練習請自行編譯後操作，不要在主機直接執行來源不明的二進位，請在虛擬機或容器等隔離環境中進行。所有程式碼僅供教學，請自行編譯，不要尋找或使用網路上的未知 crackme 樣本。

練習一：檔案存取追蹤。編譯以下程式，它會讀取一個隱藏的金鑰檔案與使用者輸入比較。用 strace 確認程式開啟了哪個檔案路徑，再改用 ltrace 觀察比較函式的參數與回傳，找出驗證邏輯的關鍵點。

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char key[64] = {0};
    char input[64];
    FILE *f = fopen("/tmp/ctf15_secret.key", "r");
    if (f) {
        fgets(key, sizeof(key), f);
        fclose(f);
    }
    printf("Enter code: ");
    fgets(input, sizeof(input), stdin);
    input[strcspn(input, "\n")] = 0;
    if (strcmp(input, key) == 0) {
        printf("Access granted\n");
    } else {
        printf("Access denied\n");
    }
    return 0;
}
```

練習二：加密庫函式追蹤。編譯以下程式，它會將輸入經過一個自訂雜湊後與預期字串比較，並呼叫標準庫函式處理記憶體。用 ltrace 掛勵 strcmp 與 malloc，觀察輸入經過處理後是否與預期相符，不需直接猜出輸入內容。

```c
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

static unsigned char custom_hash(unsigned char c) {
    return (c * 3 + 0x17) & 0xFF;
}

int main(void) {
    char buf[64];
    printf("Enter code: ");
    fgets(buf, sizeof(buf), stdin);
    buf[strcspn(buf, "\n")] = 0;
    unsigned char *out = malloc(strlen(buf) + 1);
    for (int i = 0; buf[i]; i++) {
        out[i] = custom_hash(buf[i]);
    }
    out[strlen(buf)] = 0;
    unsigned char expect[] = {0x4A, 0x4D, 0x50, 0x53, 0x56, 0x59, 0x00};
    if (strcmp((char*)out, (char*)expect) == 0) {
        printf("Access granted\n");
    } else {
        printf("Access denied\n");
    }
    free(out);
    return 0;
}
```

練習三：網路與進程追蹤。編譯以下程式，它會嘗試連線到本機某個 port 並接收資料後再比較。用 strace 觀察 socket、connect 與 recv 的呼叫順序，確認程式是否真的進行網路通訊，再搭配 ltrace 查看後續的字串比較。請僅在隔離環境中執行，不要連線到外部未知服務。

```c
#include <stdio.h>
#include <string.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>

int main(void) {
    int sock = socket(AF_INET, SOCK_STREAM, 0);
    struct sockaddr_in addr = {0};
    addr.sin_family = AF_INET;
    addr.sin_port = htons(12345);
    addr.sin_addr.s_addr = INADDR_LOOPBACK;
    if (connect(sock, (struct sockaddr*)&addr, sizeof(addr)) == 0) {
        char buf[64] = {0};
        recv(sock, buf, sizeof(buf), 0);
        close(sock);
        printf("Received: %s\n", buf);
    } else {
        printf("Connection failed\n");
    }
    return 0;
}
```

對應題型：crackmes.one 上的 Keygenme、Patchme、Anti-debug 分類，以及 picoCTF 逆向類中出現的檔案讀取、序號驗證、網路通訊與庫函式加密題目。這些題目通常不會給出明確密碼，重點在於觀察執行期間的系統呼叫與庫函式行為。

### 分級提示

提示一（方向）：先用 Ghidra 或 objdump 確認程式會呼叫哪些系統呼叫或庫函式，再決定用 strace 還是 ltrace，不要直接猜輸入或暴力破解。

提示二（關鍵指令）：用 strace -e trace=file,network ./practice 追蹤檔案與網路行為；用 ltrace -e strcmp ./practice 追蹤字串比較；若需要附加到現有進程，用 strace -p <pid>。

<details>
<summary>參考作答（點擊展開，不含挑戰密碼或 flag 答案）</summary>

練習一：用 strace -f -e trace=file ./practice 可看到程式開啟 /tmp/ctf15_secret.key 的路徑；接著用 ltrace -e strcmp ./practice 觀察比較的兩個參數與回傳值，若回傳為 0 即表示比對通過，重點在於確認檔案內容即為金鑰來源。

練習二：用 ltrace -e strcmp,malloc ./practice 觀察 malloc 配置的緩衝區與 strcmp 的回傳，輸入經過 custom_hash 後若與 expect 陣列相符則 strcmp 回傳 0，可透過觀察回傳值反推驗證條件，不需直接猜出輸入。

練習三：用 strace -e trace=network ./practice 觀察 socket、connect 與 recv 的呼叫，確認程式是否連線到本機 12345 port；若連線失敗則後續不會執行比較，重點在於網路行為先於驗證邏輯發生。

所有操作請限於你自己編譯的練習程式與隔離環境，不要嘗試附加到系統服務或來源不明的進程。
</details>

### 完成勾選

- [ ] 進階 Reverse 15 strace 與 ltrace 追蹤 已完成

---

[← 上一課：進階 Reverse 14 Frida 動態插樁](lesson14.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 16 反除錯與對策 →](lesson16.html)
