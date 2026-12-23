---
layout: page
title: "進階 Reverse 12：gdb 進階與 pwndbg"
---

### 概念講解

基礎課（Lesson 30-36）已帶過 gdb 的 break、step、print 與 Ghidra 的反編譯流程，本課不重複那些操作。這裡要討論的是「為什麼光會下斷點還不夠」，以及在 CTF 逆向與 pwn 題目中，單靠 Ghidra 看偽代碼常常卡住，必須轉回 gdb 做動態驗證的情況。

第一個常見誤解是「gdb 只用來除錯崩潰的程式」。實際上 gdb 是一個可程式化的執行環境控制器：你可以暫停程式、讀寫任意記憶體、修改暫存器、改變執行流程、甚至記錄指令序列後倒帶重執。對逆向來說，這等於你擁有了一台可控的「時間機器」來觀察程式如何處理輸入、如何解密字串、如何呼叫系統函式。

第二個誤解是「沒有原始碼或符號表，gdb 就沒用」。符號表雖然方便，但 gdb 可直接反組譯位址、dump 記憶體內的機器碼、根據偏移量尋找函式入口。很多 CTF 題目刻意去掉符號（stripped）或開啟 PIE，這時靠 Ghidra 的靜態圖表很難判斷執行時期的實際位址，gdb 配合 pwndbg 才能把虛擬位址與記憶體配置對應起來。

第三個誤解是「ASLR 開啟後 gdb 無法預測位址，所以沒意義」。ASLR 讓程式每次執行的基址不同，但 gdb 可關閉 ASLR（disable-randomization）來重現固定位址，也可在執行期間用 vmmap 查看各段區塊的真實位址，再配合相對偏移計算 libc 基址或系統函式位置，這正是 pwn 題漏洞利用的核心步驟。

第四個誤解是「pwndbg 只是 gdb 換個顏色」。pwndbg 是一組 gdb Python 擴充，提供記憶體視窗、堆疊追蹤、堆塊分析、ROP 小工具、保護機制檢查等指令，大量減少手動算偏移與查表的工作，在時限賽中差別非常大。

跟 CTF 的關係：逆向題常需要確認某個分支是否會被執行、某個比較是用 strcmp 還是 memcmp、某個解密迴圈到底產出什麼字串；pwn 題則需要確認緩衝區溢位的偏移、canary 值、libc 版本、one-gadget 位址。這些都無法單靠靜態反編譯確定，必須在 gdb 裡動態執行、觀察暫存器與記憶體，才能拿到可用的 exploit 資訊。簡單說，Ghidra 幫你猜結構，gdb 幫你證實行為，兩者缺一不可。

### 指令與工具

gdb 基礎進階指令（不重教 break/step/print）：
- `break *0x401234`：在絕對位址下斷點，適合沒符號或 PIE 開啟的二進位檔。
- `info registers` / `info reg`：檢視 rip/rsp/rbp 等暫存器，確認程式目前執行到哪裡與堆疊佈局。
- `x/20i $rip`：以組譯指令 dump 目前執行位址附近的 20 行，不需反組譯整個函式。
- `x/s 0x7fffffffe000`：將記憶體位址解讀為字串，用來查看緩衝區內的輸入內容。
- `x/x 0x404020`：以十六進位 dump 記憶體，查看全域變數、GOT 表或函式指標。
- `p/x $rax`：以十六進位印出暫存器值，或 `p/x (char*)0x...` 解讀指標。
- `set $rip = 0x401234` / `jump *0x401234`：強行修改執行流程，繞過檢查分支（相當於動態打補丁）。
- `disassemble /r 函式名`：反組譯指定函式並顯示機器碼，適合 stripped 二進位檔找入口。
- `layout src` / `layout asm` / `layout regs`：分割視窗同時看原始碼/組譯/暫存器，減少來回輸入指令。
- `record` / `record-stop` / `reverse-stepi`：記錄執行並倒帶，找出資料哪一行被覆寫的來源（time-travel debugging）。
- `handle SIGSEGV nopass stop`：段違錯時停住不交給程式處理，方便檢查當時的記憶體狀態。
- `set follow-fork-mode child`：除錯 fork 出的子程式，適合伺服器型題目。
- `set environment LD_PRELOAD=./libc.so.6`：指定 libc 版本，模擬遠端伺服器環境。
- `set disable-randomization on`：關閉 ASLR，讓每次執行位址固定，方便反覆驗證偏移。

pwndbg 常用工具與指令（安裝後在 gdb 裡直接可用）：
- `pwndbg`：啟動後自動載入 context 視窗，顯示 disasm、stack、registers、threads、memory。
- `telescope 0x7fffffffe000 20`：從指定位址開始 dump 堆疊/記憶體，並嘗試解讀為指標，適合找返回地址與 canary。
- `vmmap`：列出程式各段區塊（code、data、heap、stack、libc）的起訖位址與權限，配合 ASLR 偏移計算。
- `checksec`：檢查二進位檔的保護機制（PIE、Canary、NX、RELRO、Fortify），判斷可用的繞過路徑。
- `ropper` / `rop`：尋找 ROP gadget 與 one-gadget，產生可用的位址清單。
- `heap` / `chunks`：分析 glibc 堆塊佈局，查看 chunk 大小、fd/bk 指標，適用於 heap pwn。
- `cyclic -l 0x6161616c`：將崩潰時的暫存器值反解為 cyclic pattern 偏移，快速確認溢位位置。
- `canary`：自動偵測並顯示 stack canary 值，免去手動從 stack 找值。
- `gdb -q ./chall` 加上 pwndbg 腳本，也可透過 `target remote` 除錯遠端 QEMU 或伺服器。

### 作業

下方是一份供讀者自行編譯的練習程式，刻意包含 stripped、PIE、Canary 與簡單比較邏輯，請編譯後用 gdb 與 pwndbg 分析：

```c
#include <stdio.h>
#include <string.h>

int check(const char *input) {
    char buf[32];
    strcpy(buf, input);
    if (strcmp(buf, "practice_ok") == 0) {
        return 1;
    }
    return 0;
}

int main(int argc, char **argv) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    if (check(argv[1])) {
        printf("Correct!\n");
    } else {
        printf("Wrong!\n");
    }
    return 0;
}
```

編譯建議（讀者自行在本地執行，不在此處給出執行結果）：
- `gcc -o rev12_practice rev12_practice.c -fno-stack-protector -no-pie`：關閉保護，方便初次觀察。
- `gcc -o rev12_hard rev12_practice.c -fstack-protector-strong -pie`：開啟 Canary 與 PIE，模擬較難題目。
- 在 gdb 裡用 `set disable-randomization on` 與 `vmmap` 觀察位址變化，用 `telescope` 找到返回地址與 canary 位置，用 `strcmp` 的行為分析比較邏輯，不要直接猜密碼。

對應題型：
- crackmes.one：基本逆向、簡單序號驗證、去除符號的二進位檔、PIE/Canary 保護檢查。
- picoCTF：Basic Reverse 入門題、GDB 調試系列、pwn 漏洞利用入門（buffer overflow、canary、one-gadget）。

請自行在 crackmes.one 或 picoCTF 尋找對應題目，練習用 gdb 動態確認偏移與保護機制，不在此處指定任何密碼或 flag。

### 分級提示

提示一方向：先編譯關閉保護的版本，在 gdb 裡用 `disassemble` 找到 check 與 main 的位址，下斷點在 strcmp 呼叫前後，觀察輸入被複製到 buf 後的記憶體內容，再比較兩個字串是否相等。開啟 PIE/Canary 後，用 `vmmap` 與 `telescope` 找出各段基址與 canary 值，計算偏移。

提示二關鍵指令：`break *位址`、`x/s`、`x/20i $rip`、`info registers`、`vmmap`、`telescope`、`set disable-randomization on`、`handle SIGSEGV nopass stop`。

<details>
<summary>參考作答方向（僅供對照步驟，不含密碼或 flag）</summary>

1. 編譯兩個版本，分別用 `file` 與 `checksec` 確認保護狀態。
2. 用 `gdb ./rev12_practice`，`set disable-randomization on` 後下斷點於 `check` 內部。
3. 輸入任意字串執行，斷下後用 `x/32bx buf` 與 `x/s buf` 查看緩衝區內容，用 `info registers` 確認 rip 與 rsp。
4. 在 strcmp 回傳前比較兩個參數位址，理解 `== 0` 代表相等的分支邏輯。
5. 改用 `rev12_hard` 版本，開啟 PIE 後用 `vmmap` 看 code 段基址，用 `telescope` 從 stack 頂部開始找返回地址與 canary，記下偏移。
6. 用 `jump` 或 `set $rip` 嘗試跳過比較分支，驗證動態修改執行流程的效果。

</details>

### 完成勾選

- [ ] 進階 Reverse 12 gdb 進階與 pwndbg 已完成

---

[← 上一課：進階 Reverse 11 虛擬機保護概念](lesson11.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 13 Patch 與繞過檢查 →](lesson13.html)
