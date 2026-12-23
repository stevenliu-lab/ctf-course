---
layout: page
title: "進階 Reverse 10：符號執行 angr 與 z3"
---

### 概念講解

符號執行（Symbolic Execution）是逆向工程從「手動閱讀組譯」邁向「自動化求解」的關鍵一步。傳統的動態除錯，如 gdb，需要你提供具體輸入值、觀察程式如何處理這個值，再根據觀察結果猜測下一個輸入；這本質上是「具體值執行」（Concrete Execution），每次只能探索一條執行路徑。符號執行則相反，它不給定實際輸入，而是把輸入標記為符號變數，讓程式在符號上運行，將每個條件分支記錄成約束（Constraint），最後交給約束求解器（如 z3）找出能讓特定路徑成立的實際輸入值。這意味著一次符號執行可以同時探索大量路徑，而不是一條條去跑。

angr 是 Python 編寫的二進位分析框架，內建符號執行引擎，能從 ELF 二進位建立控制流程圖（CFG）、追蹤資料流、模擬系統呼叫，並把程式狀態轉成 z3 能理解的邏輯公式。z3 則是微軟開發的高效能 SMT 求解器，專門處理位向量（BitVector）、陣列與布林約束，能在符號執行產生大量約束後，快速回傳一組滿足所有約束的具體數值，也就是你要找的 flag 或輸入。

常見誤解第一，以為符號執行是「萬能鑰匙」，輸入二進位就自動吐出 flag。事實上符號執行會遇到「路徑爆炸」問題，複雜程式的分支組合數可能呈指數級增長，加上迴圈、遞迴、動態載入、原生函式呼叫與自我修改程式碼，都讓符號執行難以完全自動化，實務上必須配合人工指定目標位址、避開無關路徑，或限制探索深度。第二，以為 angr 可以直接處理所有惡意程式或加密殼，實際上惡意程式分析只講概念與隔離環境，不提供取得真實樣本的方式，且混淆與殼保護會大幅降低符號執行的可用性。第三，以為 z3 求出的結果一定等於正確輸入，實際上 z3 只保證滿足你給出的約束，若你漏掉長度檢查、字元編碼或執行環境差異，得到的輸入在實際二進位中可能仍被拒絕。

在 CTF 中符號執行適用於 keygenme、重複驗證、多層條件分支與部分加密類 reversing 題目。出題者常把驗證邏輯拆成許多 if-else 與位運算，每一層都要正確才能通過，手動逆向每個分支很耗時；符號執行能把所有分支條件收集成約束，一次求解出合法輸入，將數小時的手動分析縮短到數分鐘。這也是進階逆向從「讀程式」邁向「寫自動化解題工具」的重要里程碑，但使用時仍須懂二進位結構、呼叫約定與記憶體模型，否則輕易產生誤正或無法收斂。

### 指令與工具

- python3：執行撰寫的符號執行腳本，載入 angr 與 z3 進行自動化分析。
- pip：安裝 angr 與 z3-solver Python 套件，建議在虛擬環境中安裝，避免污染系統套件。
- angr：二進位符號執行框架，`angr.Project` 載入二進位，`Project.factory.entry_state()` 建立入口狀態，`Project.factory.simulation_manager()` 管理執行探索，`simgr.explore(find=..., avoid=...)` 指定目標位址與避開位址，`simgr.found[0].posix.dumps(0)` 取得標準輸入內容。
- z3：SMT 約束求解器，`z3.Solver()` 建立求解器，`z3.BitVec` 建立位向量符號變數，`solver.add()` 加入約束，`solver.check()` 判斷可滿足性，`solver.model()` 取得具體數值解。
- Ghidra：靜態反編譯，找出驗證函式入口、成功與失敗分支的位址，為符號執行提供 find 與 avoid 的目標位址。
- gdb：動態除錯，驗證符號執行求出的輸入在實際二進位中是否真的通過，檢查暫存器與記憶體狀態，與符號執行結果交叉驗證。

### 作業

下列練習請自行編譯、執行與逆向，不要請他人給密碼或 flag：

練習一：符號執行尋找合法輸入
將以下 C 程式碼儲存為 sym_check.c，自行以 gcc 編譯後，用 Ghidra 找出驗證函式中「接受」與「拒絕」分支的位址，再用 angr 的符號執行尋找能達到接受分支的輸入，最後用 gdb 驗證該輸入是否真的讓程式印出 Accepted。

```c
#include <stdio.h>
#include <string.h>

int check(const char *s) {
    if (strlen(s) != 6) return 0;
    unsigned int v = 0;
    for (int i = 0; i < 6; i++) {
        v = ((v << 5) | (v >> 27)) + (unsigned char)s[i];
        v ^= 0x9E3779B9;
    }
    return v == 0xA5A5A5A5;
}

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    if (check(argv[1])) {
        printf("Accepted\n");
    } else {
        printf("Rejected\n");
    }
    return 0;
}
```

練習二：多層條件分支符號執行
將以下程式碼儲存為 multi_branch.c，同樣自行編譯與逆向，這個程式有三層獨立檢查，每層都要通過才算成功，適合用 angr 的 `explore` 同時定位多個目標位址，或用 z3 直接把三層約束組合求解。

```c
#include <stdio.h>
#include <string.h>

int check1(const char *s) {
    return strlen(s) == 4 && s[0] == 'A' && s[3] == 'Z';
}

int check2(const char *s) {
    return strlen(s) == 4 && (unsigned char)s[1] + (unsigned char)s[2] == 0xC7;
}

int check3(const char *s) {
    return strlen(s) == 4 && s[0] ^ s[1] ^ s[2] ^ s[3] == 0x5A;
}

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <input>\n", argv[0]);
        return 1;
    }
    if (check1(argv[1]) && check2(argv[1]) && check3(argv[1])) {
        printf("Accepted\n");
    } else {
        printf("Rejected\n");
    }
    return 0;
}
```

對應題型：crackmes.one 上的 keygenme 與 symbolic execution 類 crackme、picoCTF 的 reversing 類題目，通常要求從二進位還原多層驗證並給出合法輸入，練習時只看題目描述與二進位檔，不索取標準答案。

### 分級提示

提示一方向：先用 Ghidra 找出驗證函式入口、成功分支與失敗分支的位址，把「通過」條件轉成 angr 的 find 目標與 avoid 目標，再讓符號執行從 main 入口開始探索，把輸入標記為符號變數。

提示二關鍵指令：使用 `angr.Project` 載入二進位，用 `simgr.explore(find=接受位址, avoid=拒絕位址)` 探索路徑，用 `simgr.found[0].posix.dumps(stdin_fd)` 取得輸入；若改用 z3，則用 `z3.BitVec` 建立符號位元組、用 `solver.add()` 加入每層檢查的約束，最後用 `solver.check()` 與 `solver.model()` 求出具體值。

<details>
<summary>參考作答（展開後僅說明方法，不含挑戰密碼或 flag）</summary>

參考作答應說明：如何在 Ghidra 中辨識 accept 與 reject 分支位址，如何用 angr 建立入口狀態並標記 stdin 為符號變數，如何設定 find/avoid 避開路徑爆炸，如何從 found 狀態取得輸入內容，以及如何用 z3 建立位向量與加入約束求解。實際的合法輸入與 flag 請自行透過上述方法產出，不在此處給出。
</details>

### 完成勾選

- [ ] 進階 Reverse 10 符號執行 angr 與 z3 已完成。

---

[← 上一課：進階 Reverse 9 還原演算法改寫成 Python](lesson9.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 11 虛擬機保護概念 →](lesson11.html)
