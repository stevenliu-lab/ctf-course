---
layout: page
title: "進階 Reverse 6：ARM64 基礎對照"
---

## 進階 Reverse 6：ARM64 基礎對照

讀完基礎 Lesson 30-36、會用 Ghidra 與 gdb 做基本反編譯之後，你可能已經習慣了 x86-64 的組裝語言與反編譯假碼。然而實戰中的 reverse 題目越來越多出現在行動裝置、IoT 固體韌體與嵌入式裝置上，這些二進位檔的目標架構往往是 ARM64（AArch64）。ARM64 與 x86-64 在暫存器、呼叫約定、指令格式與棧操作上都有顯著差異，直接套用 x86 的直覺去看 ARM64 的假碼，很容易誤判參數位置、分支條件或棧框架結構。

本課不重教 Ghidra 基本操作或 gdb 指令，也不重講什麼是暫存器、什麼是指令，重點在於把 ARM64 與 x86-64 做基礎對照，讓你能快速建立「ARM64 組裝語言長怎樣、跟 x86 有什麼不同、Ghidra 假碼該怎麼讀」的概念。所有練習程式以原始碼區塊提供，請讀者自行編譯為 ARM64 二進位後實驗；不放任何挑戰密碼或 flag，也不提供惡意程式樣本取得方式。惡意程式相關內容僅限概念講解與隔離環境分析，不涉及真實樣本的取得。

---

### 1. 概念講解

ARM64 是 ARM 架構在 AArch64 執行狀態下的 64 位元模式，跟 32 位元的 AArch32 並存。現代 iPhone、Android 裝置、樹莓派與大量 IoT 設備都是 ARM64，所以 crackmes.one 與 picoCTF 上越來越多 reverse 題目的目標架構正是 ARM64。如果你只會讀 x86-64 的組裝語言，遇到 ARM64 二進位就會發現參數傳遞位置不對、棧操作沒有 push/pop、條件分支看不懂，Ghidra 假碼也讀起來很陌生。

x86-64 是 CISC 架構，指令長度可變，一條指令可能是 1 到 15 個位元組；ARM64 是 RISC 架構，幾乎所有指令都是固定 4 位元組長度，且必須 4 位元組對齊。這意味著反組譯時不會遇到指令邊界模糊的問題，但也代表常數不能直接嵌入大多數指令，64 位元常數通常要用 MOVZ/MOVK 連續好幾條指令才能建構出來，Ghidra 假碼裡會看到一連串看似奇怪的常數組裝指令。

暫存器體系完全不同。ARM64 有 X0-X30 共 31 個 64 位元通用暫存器，W0-W30 是它們的低 32 位元視圖；X31 讀取時是棧指標 SP，寫入時則是零寄存器 ZR；X30 是連結暫存器 LR（存放返回位址），X29 是框架指標 FP。沒有 x86 那樣單一的 EFLAGS/RFLAGS 大旗標暫存器，取而代之的是 NZCV 四個旗標（負、零、進位、溢位）。多數資料處理指令可以加 S 後綴（如 ADDS、SUBS）直接更新旗標，不需要像 x86 那樣分開寫 cmp 再跳轉。

呼叫約定（AAPCS64）也與 x86-64 System V ABI 不同。前 8 個整數參數依序用 X0-X7 傳遞，回傳值放在 X0-X1，X19-X28 是 callee-saved（被呼叫函數必須保存並還原），函數結尾用 RET 指令跳回 X30 裡的位址。棧必須維持 16 位元組對齊，且 ARM64 沒有 push/pop 指令，棧操作靠 SUB/ADD SP 調整棧指標，搭配 LDR/STR 儲存或載入暫存器。這與 x86-64 用 push 儲存參數、pop 恢復暫存器的習慣截然不同。

一個常見誤解是：以為 ARM64 的 LDR 一定是從記憶體讀取資料。實際上 LDR 也可以載入位址池（literal pool）裡的常數，或做基址＋偏移的位址計算；Ghidra 有時會把位址計算誤認成記憶體存取，導致假碼出現多餘的指針解參考，需要手動確認該 LDR 到底是讀記憶體還是算位址。

另一個常見誤解是：以為 ARM64 跟 x86 指令可以一對一對應。事實上 ARM64 沒有直接的 push/pop，沒有 x86 的 lea 指令（改用 ADD 搭配位址運算），沒有 test+je 組合（改用 CBZ/CBNZ），條件分支全依賴 NZCV 旗標。直接套用 x86 的閱讀習慣，很容易把 CBZ 看錯成無條件跳躍，或把 MOVZ/MOVK 序列看成無意義的常數載入。

還有一個誤解是：以為只有 ARM 主機才能分析 ARM64 二進位。事實上 QEMU user-mode（qemu-aarch64）可以在 x86 主機上直接執行 ARM64 可執行檔，搭配 gdb-multiarch 除錯，Ghidra 也能反組譯 ARM64，只需要匯入時正確選擇語言（ARM:AARCH64）。這讓你在沒有實體 ARM 設備的情況下也能練習 ARM64 反向工程。

跟 CTF 的關係非常直接：越來越多 reverse 與 pwn 題目以 ARM64 為目標架構，包括行動裝置 crackme、IoT 韌體、以及在 qemu 上執行的 pwn 題。掌握 ARM64 基礎指令、呼叫約定與棧對齊規則，才能看懂 Ghidra 對 ARM64 的假碼、找到關鍵比較分支、理解系統呼叫（透過 SVC #0，系統號在 X8），並在需要時分析 ARM64 上的 ROP 鏈（需注意棧 16 位元組對齊與 gadget 尋找與 x86 不同）。這一課的目標是建立這個基礎，讓你面對 ARM64 二進位時不再覺得陌生。建議先在本機用交叉編譯器與 qemu 跑通幾個小程式，再去碰 crackmes.one 上的真題，不要跳過對暫存器與呼叫約定的手動確認。

---

### 2. 指令與工具

下面列出 ARM64 常見指令與分析工具，每項附白話說明，幫助你把 x86 的知識映射到 ARM64 上。

- MOV / MOVZ / MOVK：移入常數。MOVZ 把 16 位元即數寫入指定位元段並清除其他位，MOVK 則寫入不清除其他位；兩者配合可建構任意 64 位元常數，這就是 ARM64 二進位常見一長串 MOVZ/MOVK 的原因。
- ADD / SUB：加減法，操作數可附加 LSL/LSR/ASR/ROR 位移，常用來做位址計算，取代 x86 的 lea 指令。
- LDR / STR：載入與儲存，支援即數偏移、預索引 [Xn, #imm]!、後索引 [Xn], #imm，以及 literal pool 載入；不一定都是讀記憶體，也可能是位址計算。
- LDP / STP：雙暫存器載入/儲存，ARM64 函數 prologue 幾乎一定會用 STP X29, X30, [SP, #-16]! 儲存 FP 與 LR，epilogue 則用 LDP 恢復。
- CMP / CMN / CCMP：比較指令，會更新 NZCV 旗標，後續用條件分支判斷；CCMP 還能在條件滿足時執行比較。
- CBZ / CBNZ：比較暫存器是否為零並分支，取代 x86 的 test + je/jne 組合，常見於字串長度檢查或空指針判斷。
- TBZ / TBNZ：測試單一位元是否為零並分支，常見於旗標位或狀態位檢查。
- B / BL / BLR / RET：無條件跳躍、分支連結（函數呼叫，把下一條指令位址存入 X30）、分支連結暫存器（透過暫存器呼叫函數指標）、返回（跳回 X30）。
- SVC：supervisor call，系統呼叫入口；ARM64 Linux 的系統呼叫透過 SVC #0 發出，系統號放在 X8，參數用 X0-X5。
- 資料處理指令加 S 後綴（ADDS, SUBS, ANDS 等）：直接更新 NZCV 旗標，不需分開寫 cmp，Ghidra 假碼裡常出現這種寫法。

- aarch64-linux-gnu-gcc / g++：交叉編譯器，在 x86 主機上編譯出 ARM64 二進位檔，適合自行製作練習程式。
- qemu-aarch64：QEMU user-mode 模擬器，在 x86 主機上直接執行 ARM64 可執行檔，適合分析 ARM64 crackme 而不需實體設備。
- gdb-multiarch：支援多架構除錯，可除錯 qemu 執行的 ARM64 程式，或搭配 qemu-aarch64 -g 做遠端除錯。
- Ghidra：支援 AArch64 反編譯，匯入時選擇正確語言（ARM:AARCH64），但呼叫約定與棧框架可能需要手動修正，不要完全信任假碼的變數名稱。
- objdump / readelf：反組譯與檢查區段、符號表，確認二進位是否被 strip、是否有除錯資訊。
- checksec：快速檢查 PIE、Canary、NX、RELRO 等防護機制，判斷二進位安全性設定。

---

### 3. 作業

請自行編譯下列練習程式為 ARM64 二進位，搭配 Ghidra 與 gdb-multiarch（或 qemu-aarch64）觀察指令與假碼。不指定任何密碼或 flag，重點在於熟悉 ARM64 基礎指令與呼叫約定。這些練習對應 crackmes.one ARM64 入門級題型（參數傳遞、簡單比較）與 picoCTF 逆向題中常見的迴圈驗證、陣列操作與字串比較題型。

練習一：參數傳遞與返回值（兩個整數相加，觀察 X0-X7 傳參與 X0 回傳）

```c
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int main() {
    int r = add(123, 456);
    printf("result = %d\n", r);
    return 0;
}
```

練習二：條件分支（輸入長度檢查，觀察 CBZ/CBNZ 與 strlen 呼叫）

```c
#include <stdio.h>
#include <string.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    if (strlen(argv[1]) == 8) {
        printf("Length matches\n");
    } else {
        printf("Length mismatch\n");
    }
    return 0;
}
```

練習三：陣列存取與迴圈（觀察 LDR/STR、棧對齊與迴圈計數器）

```c
#include <stdio.h>

int main() {
    int arr[5] = {10, 20, 30, 40, 50};
    int sum = 0;
    for (int i = 0; i < 5; i++) {
        sum += arr[i];
    }
    printf("sum = %d\n", sum);
    return 0;
}
```

練習四：字串比較（觀察 strcmp 呼叫、X0-X2 傳參與回傳值比較）

```c
#include <stdio.h>
#include <string.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <password>\n", argv[0]);
        return 1;
    }
    if (strcmp(argv[1], "example") == 0) {
        printf("Correct\n");
    } else {
        printf("Wrong\n");
    }
    return 0;
}
```

編譯指令範例（請自行替換檔名，只在隔離環境中執行）：

```bash
aarch64-linux-gnu-gcc -static -o practice1 practice1.c
aarch64-linux-gnu-gcc -static -o practice2 practice2.c
aarch64-linux-gnu-gcc -static -o practice3 practice3.c
aarch64-linux-gnu-gcc -static -o practice4 practice4.c
qemu-aarch64 ./practice1
```

觀察重點：
- Ghidra 反編譯後，add 函數的兩個參數分別對應哪個暫存器？結果如何回傳？
- 練習二中，argc 與 strlen 回傳值的比較用了什麼條件分支指令？跳轉目標是哪裡？
- 練習三中，陣列元素是用 LDR 還是 STR 存取？SP 是否維持 16 位元組對齊？
- 練習四中，strcmp 呼叫前後 X0-X2 分別傳了什麼？回傳值在 X0 與 0 比較時用了什麼指令？

建議將每個程式編譯後載入 Ghidra 比較假碼，再用 gdb-multiarch 的 disassemble 確認關鍵分支條件對應的組裝指令。記得只在隔離環境（如虛擬機或容器）中執行你自己編譯的練習程式，不要下載或執行來源不明的二進位檔。

---

### 4. 分級提示

提示一（方向）：從 main 函數開始看，找出哪裡呼叫 strcmp/strlen，確認參數依序放在 X0、X1、X2，回傳值在 X0；留意 NZCV 旗標被哪條指令設定，CBZ/CBNZ 跳到了哪個區塊，不要假設 Ghidra 假碼的變數名稱與原始碼一致。

提示二（關鍵指令）：重點關注 CMP/CMN、CBZ/CBNZ、TBZ/TBNZ、RET 這幾條指令，以及 X0 回傳值和 X30 LR 的使用；若假碼控制流看不懂，用 objdump -d 與 gdb 的 disassemble 對照實際指令順序。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

練習一：應看到兩個參數分別在 X0 與 X1 進入 add 函數，ADD 指令把結果放回 X0，main 接收後直接傳給 printf。Ghidra 假碼應能辨識出 add(int, int) 的簽名。

練習二：應看到對 argc 與 2 的比較（CBZ/CBNZ 處理少於參數的情況），以及 strlen 回傳值與 8 比較後的條件分支，決定印出 "Length matches" 還是 "Length mismatch"。

練習三：應看到 LDR 從陣列基址＋偏移載入元素，STR 或 ADD 累加到 sum，迴圈計數器 i 通常放在某個暫存器中，SP 在 prologue 與 epilogue 維持 16 位元組對齊。

練習四：應看到 strcmp(argv[1], "example") 透過 X0、X1 傳入兩個字串指標，呼叫後 X0 回傳值與 0 比較（CMP 與 CBZ/CBNZ），決定印出 "Correct" 還是 "Wrong"。以上僅為分析方向，不涉及任何實際挑戰的密碼或 flag。

</details>

---

### 5. 完成勾選

- [ ] 進階 Reverse 6 ARM64 基礎對照 已完成

---

[← 上一課：進階 Reverse 5 編譯器最佳化對反編譯的影響](lesson5.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 7 Ghidra 進階操作 →](lesson7.html)