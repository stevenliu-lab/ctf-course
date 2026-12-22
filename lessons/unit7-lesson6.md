---
layout: page
title: "Lesson 35：crackme 練習（找密碼比對、patch 跳轉）"
---

### 1. 概念講解

crackme 是一種專門為逆向工程練習而設計的小型程式，通常會要求使用者輸入密碼，然後判斷密碼是否正確，正確就顯示「成功」或旗標，錯誤就顯示「錯誤」並結束。crackme 的核心在於「比對」與「分支跳轉」：程式會把使用者輸入的字串與正確密碼（或其雜湊值）做比較，比較結果決定 CPU 下一條指令要從哪裡繼續執行，也就是所謂的跳轉。生活上可以想像成一扇上鎖的門，門旁邊有個按鈕，輸入正確密碼門就會開啟，輸入錯誤則警報響起；逆向分析就像是找出這個按鈕背後的電路邏輯，看看是什麼條件讓門打開。

典型的 crackme 分析流程通常分成幾個階段。第一步是 strings 摸底，也就是用 `strings` 指令掃描二進制檔案中的可列印字串，找出「Enter password」、「Correct」、「Wrong」之類的提示文字，這些字串往往暗示了驗證邏輯附近的位置。第二步是用 Ghidra 做靜態分析，開啟檔案後找到 main 函數與自定義驗證函數，閱讀反編譯擬似碼，找到哪裡發生密碼比對（例如 `strcmp` 呼叫或手動逐位元組比較），並標記比較後的條件跳轉指令。第三步是用 gdb 動態驗證，在關鍵比較指令下斷點，執行程式後觀察暫存器與記憶體中的實際數值，確認比較邏輯是否如靜態分析所預期。第四步是 patch 跳轉，也就是修改二進制檔案中的條件跳轉指令（例如將 `je` 改成 `jne`，或將 `jne` 改成 `je`，或直接改成無條件跳轉 `jmp`），讓程式無論輸入什麼都走向「成功」分支。

patch 跳轉前一定要先備份原始二進制檔，因為直接修改機器碼很容易寫錯位元組，導致程式無法執行或行為異常，備份可以讓你隨時回到原始狀態重新嘗試。條件跳轉指令在 x86-64 中常見的有 `je`（相等時跳轉）、`jne`（不相等時跳轉）、`jz`（零旗標設定時跳轉）、`jnz`（零旗標未設定時跳轉）等，它們都依賴之前的比較指令（如 `cmp` 或 `test`）所設定的旗標。patch 的做法是在十六進位編輯器中找到這些指令的 opcode，並替換成另一個跳轉指令的 opcode，或是幾個 NOP 指令（`0x90`）來取消跳轉。

crackme 與相關分析技術只能用在練習題目或自己有權限的程式上，未經授權對他人軟體進行逆向與修改可能違反法律與服務條款，請務必遵守相關規定，將練習範圍限制在 crackmes.one 等公開練習平台或自己編寫的範例程式。

### 2. 指令範例（Arch Linux）

安裝 gdb 與十六進位編輯器：

```bash
sudo pacman -S gdb xxd
```

備份原始二進制檔（patch 前必須先備份）：

```bash
cp ./crackme ./crackme.bak
```

準備一個簡單的 C 範例程式（crackme_example.c），包含密碼比對與條件跳轉：

```c
#include <stdio.h>
#include <string.h>

int check_password(const char *input) {
    const char *correct = "practice123";
    if (strcmp(input, correct) == 0) {
        return 1;
    }
    return 0;
}

int main() {
    char buf[64];
    printf("Enter password: ");
    scanf("%63s", buf);
    if (check_password(buf)) {
        printf("Access granted!\n");
    } else {
        printf("Access denied.\n");
    }
    return 0;
}
```

編譯範例程式，不加除錯資訊以模擬實際 crackme 狀況：

```bash
gcc -o crackme_example crackme_example.c
```

用 strings 掃描檔案中的可列印字串，尋找提示文字：

```bash
strings ./crackme_example
```

用 Ghidra 開啟二進制檔案，找到 main 與 check_password，閱讀反編譯擬似碼，定位密碼比對與條件跳轉位置。

用 gdb 載入執行檔並下斷點：

```bash
gdb ./crackme_example
```

在 main 函數下斷點：

```bash
break main
```

執行程式直到斷點處：

```bash
run
```

查看暫存器與記憶體，觀察比較指令執行前後的旗標狀態：

```bash
info registers
```

反組譯當前函數，找到 `cmp` 與條件跳轉指令（如 `je`、`jne`）的位址：

```bash
disassemble main
```

在條件跳轉指令處下斷點，執行後觀察兩個比較值：

```bash
break *0x地址
```

離開 gdb：

```bash
quit
```

用 xxd 查看二進制檔案中的機器碼，找到條件跳轉指令的 opcode 位置：

```bash
xxd ./crackme_example | grep -A2 -B2 地址
```

patch 跳轉指令（範例：將 je  opcode 替換為 jne，或改為 NOP，請依實際 opcode 自行判斷）：

```bash
printf '\x75' | dd of=./crackme_example bs=1 seek=位址 conv=notrunc
```

patch 後備份測試，執行修改後的檔案觀察行為變化：

```bash
./crackme_example
```

### 3. 講義後作業

**概念驗證題**

1. crackme 的典型分析流程包含哪些步驟？請簡單說明每個步驟的目的。
2. 在 x86-64 中，`je` 與 `jne` 分別代表什麼含義？它們依賴什麼旗標來決定是否跳轉？
3. 為什麼在 patch 二進制檔案之前必須先備份？若 patch 錯誤位元組會發生什麼情況？

**對應練習**

- 編譯上方 `crackme_example.c`，用 strings 掃描字串，再用 Ghidra 找到密碼比對與條件跳轉的位置，僅記錄分析方法，不嘗試取得或公開任何密碼。
- 用 gdb 在條件比較與跳轉指令處下斷點，執行程式觀察暫存器與旗標，驗證靜態分析的結果是否符合執行時的實際行為，僅供學習觀察之用。
- 將備份後的二進制檔案中的條件跳轉指令替換為 NOP 或反向跳轉，執行修改後的檔案觀察分支變化；這是針對自己編寫的練習程式，不涉及任何實際 crackme 密碼。
- 前往 crackmes.one 尋找難度較低的簡單 crackme 題目，只使用上述方法分析比對邏輯與跳轉位置，僅記錄分析流程，不尋找或公開完整密碼。

### 4. 分級提示

**提示一**：先用 `strings` 掃描二進制檔案找出提示字串，再用 Ghidra 找到 main 與驗證函數，在反編譯視窗中定位 `strcmp` 或條件判斷，標記比對後的跳轉指令位址。

**提示二**：用 gdb 在跳轉指令處下斷點，執行程式觀察 `cmp` 結果與旗標，確認哪個分支代表「成功」。patch 前務必用 `cp` 備份原始檔，若修改錯誤可隨時還原重試。

<details>
<summary>參考作答（點擊展開，不含完整 crackme 密碼）</summary>

1. 典型流程為：strings 掃描字串摸底 → Ghidra 靜態分析找 main 與比對邏輯 → gdb 動態驗證暫存器與旗標 → patch 條件跳轉指令（如 je/jne）讓程式走向預期分支，patch 前需先備份原始二進制檔。
2. `je` 代表「相等時跳轉」（equal），`jne` 代表「不相等時跳轉」（not equal），兩者都依賴之前 `cmp` 或 `test` 指令所設定的零旗標（ZF）來決定是否跳轉。
3. 備份是為了防止 patch 錯誤位元組導致程式損壞、無法執行或行為異常，備份可讓你隨時回到原始狀態重新嘗試，避免損毀唯一的練習檔案。
</details>

### 5. 完成勾選框

- [ ] Lesson 35 crackme 練習（找密碼比對、patch 跳轉）已完成

---
  
[← 上一課：Lesson 34 動態分析](unit7-lesson5.html) | [回課程目錄](../index.html) | [下一課：Lesson 36 加密 exe 實戰 →](unit7-lesson7.html)
