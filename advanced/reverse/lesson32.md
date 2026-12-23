---
layout: page
title: "進階 Reverse 32：寫自己的 crackme"
---

### 1. 概念講解

這一課換個位置思考：不再是破別人的題，而是自己出題、設計讓別人來破的 crackme。這聽起來像反過來學，其實是進階逆向的必經關卡。當你必須主動設計驗證邏輯、藏起正確答案、加殼、加反除錯時，才會真正體會到反編譯器與除錯器在分析時會抓到哪些痕跡，哪些寫法會洩漏線索，哪些假分支會讓逆向者浪費時間。這與 CTF 的關係很直接：出題者與解題者是同一個對抗系統的兩面，懂得怎麼出題，才更懂得題目可能藏著什麼陷阱。

設計 crackme 第一原則：不要單一比對。很多初學者會寫 `if (strcmp(input, "flag") == 0)` 這樣一刀斷，這在 Ghidra 裡一眼就看出來，除錯器下個斷點就過了。進階設計應該分層驗證：第一階段快速過濾不合法輸入（長度、字元集、checksum），第二階段才進行實際邏輯驗證，甚至第三階段再做一次交叉驗證。正確答案不該出現在任何字串常數或 immediate 數值裡，可以拆成多個部分，由迴圈或查表在運行時組裝，這樣 `strings` 跟簡單搜尋就抓不到了。

控制流也要有意義地混淆，但不需要整 Ollvm 那麼重。簡單做法：把驗證拆成多個小函式，用函式指標表或 switch 跳轉表來調度，讓反編譯器的假碼流程圖看起來亂七八糟。條件跳轉可以反過來寫（`jne` 改成 `je` 跑假分支），讓動態追蹤時需要反著想。這些技巧在 CTF 逆向題裡非常常見，特別是中高難度題目喜歡用假 flag 字串、死代碼、無效跳轉來干擾靜態分析。

加殼與反除錯是這一課的另外兩個支柱。UPX 這類殼程會把原始段壓縮、新增解密 stub，靜態分析時會看到高 entropy 區段與異常的 import 表，這本身就是一個提示。反除錯方面，常見手法有 `ptrace(PTRACE_TRACEME)` 自檢（被除錯時會失敗）、`rdtsc` / `clock_gettime` 量測兩點間時間（除錯單步會拉開時間差）、檢查代碼段是否被寫入 INT3 斷點。這些都不需要真實惡意程式樣本，自己寫小程式驗證即可，並在隔離環境中進行。

最後提醒：寫 crackme 的目的是教學與練習，不是為了防止所有逆向。任何本地驗證的程式，只要夠有動機與足夠時間，都可以被脫殼、被 patch、被符號執行解出。所以設計時應該考慮「讓分析成本變高」，而非「絕對不可破」。這個心態對 CTF 出題與防禦側程式保護都一樣適用。

### 2. 指令與工具

這一課的練習程式請讀者自己編譯，不要直接使用別人提供的 binary。下面三段原始碼可直接複製到本地 `.c` 檔，用 `gcc` 編譯後試驗。所有指令皆附白話說明。

常用指令與工具：
- `gcc -O2 -o crackme crackme.c`：用 gcc 編譯 C 原始碼，`-O2` 開啟中度最佳化，讓組合語言較貼近實戰。
- `strip --strip-all crackme`：移除所有符號表與除錯資訊，讓反編譯器看不到函式名稱。
- `file crackme`：查看檔案型別、位元數、連結方式，確認是 ELF 64-bit LSB。
- `strings crackme`：列出檔案中可列印字串，快速確認有沒有殘留明文提示。
- `readelf -h crackme` / `readelf -S crackme`：檢查 ELF 檔頭與段區，看是否有可疑段或異常入口點。
- `upx --best crackme`：用 UPX 加殼壓縮，觀察 entropy 與段區變化，體驗靜態分析受阻。
- `gdb -q ./crackme`：除錯自己寫的程式，練習下斷點、看暫存器、追蹤驗證分支。
- `ltrace -e strcmp+strcmp ./crackme 'test'`：追蹤函式庫呼叫，看字串比對發生什麼。
- `ghidra`：開啟編譯後的 binary，嘗試在沒有符號的情況下還原驗證邏輯。

練習程式一：多層驗證 crackme（自己編譯，自己設計答案）

```c
/* crackme_layers.c - 多層驗證範例，請自行修改常數後編譯使用 */
#include <stdio.h>
#include <string.h>
#include <stdint.h>

static uint32_t stage1_checksum(const char *s) {
    uint32_t h = 0x811c9dc5;
    while (*s) {
        h ^= (unsigned char)*s++;
        h *= 0x01000193;
    }
    return h;
}

static int stage2_transform(const char *s) {
    /* 把每個字元經簡單運算後求和，避免直接比對明文 */
    int sum = 0;
    for (size_t i = 0; s[i]; i++) {
        sum += ((unsigned char)s[i] ^ 0x5a) + (int)i;
    }
    return sum;
}

int main(int argc, char **argv) {
    if (argc < 2) {
        puts("Usage: crackme_layers <key>");
        return 1;
    }

    /* 第一層：長度過濾 */
    if (strlen(argv[1]) != 8) {
        puts("Wrong length.");
        return 1;
    }

    /* 第二層：checksum 快速擋，避免直接進入主驗證 */
    if (stage1_checksum(argv[1]) != 0x973d319bu) {
        puts("Checksum failed.");
        return 1;
    }

    /* 第三層：變換後求和比對，正確答案不直接出現在字串裡 */
    if (stage2_transform(argv[1]) != 1234) {
        puts("Transform failed.");
        return 1;
    }

    puts("Accepted!");
    return 0;
}
```

編譯：`gcc -O2 -o crackme_layers crackme_layers.c && strip --strip-all crackme_layers`。請自行修改常數與長度，讓這個程式成為「只有你知道答案」的練習題。

練習程式二：ptrace 反除錯自檢（自己編譯）

```c
/* anti_dbg.c - 偵測是否被除錯，請在隔離環境試驗 */
#include <stdio.h>
#include <sys/ptrace.h>
#include <time.h>
#include <unistd.h>

static int is_traced(void) {
    /* PTRACE_TRACEME 被除錯時會失敗，這是最經典的自檢手法 */
    return ptrace(PTRACE_TRACEME, 0, 1, 0) == -1;
}

int main(void) {
    if (is_traced()) {
        puts("Debugger detected.");
        return 1;
    }

    struct timespec t1, t2;
    clock_gettime(CLOCK_MONOTONIC, &t1);
    /* 這裡放一段輕量運算，正常執行應該很快 */
    volatile long x = 0;
    for (long i = 0; i < 10000000L; i++) x += i;
    clock_gettime(CLOCK_MONOTONIC, &t2);

    long ns = (t2.tv_sec - t1.tv_sec) * 1000000000L + (t2.tv_nsec - t1.tv_nsec);
    if (ns > 500000000L) { /* 500ms 以上懷疑單步除錯 */
        puts("Timing anomaly.");
        return 1;
    }

    puts("Clean environment.");
    return 0;
}
```

編譯：`gcc -O2 -o anti_dbg anti_dbg.c`。一般執行會印出 "Clean environment."，在 `gdb` 裡執行則會觸發 "Debugger detected."。請嘗試用 gdb 繞過這個檢查（例如跳過 ptrace 傳回值），體驗反除錯的攻防。

### 3. 作業

1. 自己寫一個本地 crackme，包含至少三層驗證（長度/字元集、檢查碼、主邏輯），正確答案不得直接以明文字串存在二進制中。編譯後用 `strip` 移除符號，再用 Ghidra 反編譯驗證自己能否還原邏輯。
2. 將同一個 crackme 用 UPX 加殼，再用 `readelf`、`strings` 與 Ghidra 對比加殼前後的差異，嘗試找出解密 stub 與原始入口點（不需完全脫殼，觀察即可）。
3. 加入一個反除錯自檢（例如 `ptrace(PTRACE_TRACEME)` 或時間差檢查），再用 gdb 嘗試繞過它，紀錄繞過方式。
4. 對應題型：crackmes.one 上的本機驗證題與 picoCTF Reverse Engineering 中的「本地 binary 驗證」類題目。只練習分析流程，不指定、不尋找密碼或 flag。
5. 將你的 crackme 交給同學或另一個環境的人嘗試破解，蒐集他們卡在哪裡，再優化自己的設計。

所有練習請在自己的本地機器或隔離虛擬機中進行，不得下載或傳播真實惡意程式樣本。

### 4. 分級提示

提示一（方向）：
不要試著在二進制中搜尋「正確答案」字串，因為這一課的設計原則就是避免明文答案。應該從驗證函式的參數、傳回值、條件跳轉的邏輯反推，搭配 gdb 動態追蹤輸入如何影響分支。

提示二（關鍵指令）：
`gdb -q ./crackme` 下斷點於驗證函式，`info registers` 看參數暫存器；`strings ./crackme` 先確認有無明文提示；`readelf -S ./crackme` 檢查段區是否有 UPX 典型的 `.upx0`/`.upx1`；`ltrace` 觀察 `strcmp`/`memcmp` 是否被呼叫。

<details>
<summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

多層 crackme 的一般解題路徑：先用 `strings` 排除明文答案，再在 Ghidra 中找到 `main` 與各驗證函式，查看 `stage1_checksum` 與 `stage2_transform` 的運算公式，反向推導出可通過所有檢查的輸入，或直接在 gdb 中跳過最後的 `jne` 分支。UPX 加殼後，靜態分析會看到 import 表幾乎清空、段區名稱改為 `.upx0`/`.upx1`，入口點指向解密 stub；動態執行到原始 OEP 後才會還原代碼。ptrace 反除錯可在 `call ptrace` 之後強制 `eax/rax` 傳回 0，或直接 `NOP` 掉條件跳轉。時間差檢查則可透過 patch 檢查閾值或跳過時量程式碼來繞過。
</details>

### 5. 完成勾選

- [ ] 進階 Reverse 32 寫自己的 crackme 已完成

---
[← 上一課：進階 Reverse 31 加密 exe 完整分析報告](lesson31.html) | [回 Reverse 大綱](../reverse.html)
---