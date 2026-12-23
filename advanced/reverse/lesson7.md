---
layout: page
title: "進階 Reverse 7：Ghidra 進階操作"
---

# 進階 Reverse 7：Ghidra 進階操作

讀完基礎 Lesson 30-36、會用 Ghidra 做基本匯入、自動分析與假碼閱讀之後，你已經能看懂一般二進位的控制流與變數。但 CTF 進階 reverse 題目與實際惡意程式分析，經常遇到自訂結構體、C++ 名稱修飾、經過混淆的控制流、需要批次處理的大量樣本，或必須手動修正 Ghidra 自動分析錯誤的情況。單靠「開專案、按一下分析、讀假碼」的基礎操作，遠遠不夠。

本課不重教 Ghidra 專案建立、匯入二進位、儲存專案、基本鍵盤快捷鍵等入門操作，也不用 gdb 教除錯基礎。重點在於進階功能：結構體與類型重建、呼叫約定與堆疊變數分析、P-Code 與反編譯器進階設定、交叉參考追蹤、Python 腳本自動化、無頭模式批次分析、以及二進位差異比對的概念。所有練習程式以原始碼區塊提供，請讀者自行編譯後在 Ghidra 中實驗；不放任何挑戰密碼或 flag，也不提供惡意程式樣本取得方式。惡意程式相關內容僅限概念講解與隔離環境分析，不涉及真實樣本的取得。

---

### 1. 概念講解

為什麼要學 Ghidra 進階操作？基礎課只教你如何把二進位檔丟進 Ghidra、跑完自動分析、讀出假碼；這對簡單 crackme 夠用，但遇到經過編譯器最佳化、結構體嵌套、C++ 虛函數表或控制流混淆的二進位，自動分析常會斷檔、變數名稱錯誤、型別全變成 undefined4 或 i4，假碼難以閱讀。進階操作的目標是讓你主動介入分析：重建正確的結構體佈局、修正呼叫約定、追蹤交叉參考找到關鍵比較點、用腳本自動化重複動作，甚至在大量樣本上做批次相似度比對。

常見誤解一：以為 Ghidra 的假碼就是原始碼，只要看得懂假碼就夠了。事實上假碼是反編譯器根據二進位推測出的近似 C 程式，變數名稱、型別、結構體欄位都是 Ghidra 猜的，錯誤率很高。不手動修正型別與結構體，假碼可能把一個結構體指標當成普通整數，或把陣列存取拆成一堆無意義的偏移運算。

常見誤解二：以為自動分析跑完就沒事了，不需要再碰 Data Type Manager 或 Symbol Table。自動分析只依賴啟發式規則，對沒有除錯符號的二進位，結構體與類型幾乎一定要手動重建；否則你會在假碼裡看到滿篇的 [0x10]、[0x14] 位元組偏移，完全看不出資料結構。

常見誤解三：以為 Ghidra 只能手動點擊分析，不能自動化。其實 Script Manager 支援 Python/Jython/Groovy，可以批次重命名函數、套用型別、匯出交叉參考、甚至自動尋找可疑模式；analyzeHeadless 則可在無圖形介面的伺服器上跑批次分析，適合 CTF 馬拉松或大量 crackme 處理。

跟 CTF 的關係非常直接：crackmes.one 上有大量逆向題目需要重建自訂結構體（例如加密上下文、節點鏈列表、遊戲角色資料），picoCTF 的 C++ reverse 題目常出現名稱修飾與虛函數表，需要 Demangler 與類型傳播才能辨識；有些題目會給你幾個相近版本的二進位，需要差異比對找出哪裡被修補（Ghidra Compare 與 BinDiff 概念）。進階 Ghidra 操作能讓你從「看得懂假碼」進階到「快速重建資料結構、自動化重複分析、在大量樣本中定位關鍵邏輯」，這正是解決中高難度 reverse 題的分水嶺。

惡意程式分析方面，進階 Ghidra 功能同樣適用：結構體重建可用於分析惡意程式的組態區塊、XRef 追蹤可用於找出 C2 通訊函數、腳本自動化可用於批次處理樣本庫。但本課僅講概念與方法，在隔離環境（如虛擬機、容器）中進行；不提供任何惡意程式樣本取得方式，也不鼓勵在沒有隔離措施的主機上執行未知二進位檔。

---

### 2. 指令與工具

下面列出 Ghidra 進階功能與相關工具，每項附白話說明，假設你已經會基本匯入與假碼閱讀。

- Data Type Manager：管理型別、結構體（structure）、共用體（union）、列舉（enum）與 bit field。進階逆向的核心工作，手動建立或修正結構體佈局，讓假碼把 `undefined4 [0x10]` 顯示為有意義的欄位名稱。
- Structure Editor：編輯結構體欄位、對齊（padding）、位元欄位（bit field）與巢狀結構。常見於重建加密上下文、遊戲資料結構或惡意程式組態區塊。
- Type Propagation：類型傳播，當你修正某個函數參數或回傳值的型別後，Ghidra 會將型別資訊傳播到所有呼叫處，更新相關假碼，減少重複手動修改。
- Symbol Table：檢視與編輯符號表，手動建立或修正函數名稱、全域變數，特別適用於 stripped 二進位或動態連結函數。
- Function Graph：檢視單一函數的控制流圖（CFG），用方塊與箭頭呈現分支與迴圈，比單純讀假碼更快掌握邏輯結構。
- Call Graph：檢視整個程式的函數呼叫關係，找出 main 與關鍵函數之間的呼叫路徑，或偵測遞迴與函數指標呼叫。
- XRefs（交叉參考）/ Reference Tracker：追蹤某個變數、字串或函數被哪些地方參考，從字串反向追到比較邏輯，是找關鍵分支條件的常用手法。
- Bookmark 與 Annotation：在指令或假碼上加書籤與註解，標記已分析過的區塊或待確認的可疑程式碼，適合大型二進位長期分析。
- P-Code：Ghidra 內部的中介碼，反編譯器先把組譯語言轉成 P-Code 再轉成假碼。了解 P-Code 能幫助你理解為什麼某些指令會被最佳化掉，或為什麼假碼出現奇怪的暫存器。
- Decompiler Options：反編譯器設定，可調整假碼顯示細節、是否顯示 P-Code、是否簡化運算，讓假碼更貼近你的閱讀習慣。
- Script Manager：內建腳本管理器，支援 Python（Jython）、Groovy 與 Java。可編寫腳本自動重命名函數、套用型別、匯出交叉參考，大量減少手動點擊。
- analyzeHeadless：無頭模式（headless）分析工具，不需要圖形介面即可在命令列執行 Ghidra 自動分析，適合伺服器批次處理或 CI 流程。
- Memory Map / Section：檢視二進位的記憶體區段（.text、.data、.rodata 等），手動建立記憶體區塊或修正區段屬性，對已壓縮或自訂區段的二進位很有用。
- Demangler：C++ 名稱修飾還原工具，把 `_ZN7Example4funcEi` 這類修飾名稱還原成 `Example::func(int)`，讓 C++ 逆向變得可讀。
- Ghidra Compare / BinDiff 概念：二進位差異比對，找出兩個版本二進位之間函數層級的差異，常用於分析補丁補了什麼或尋找變體之間的相同邏輯。
- Calling Convention / Stack Variable Analysis：檢視與修正呼叫約定（如 x86-64 System V ABI）與堆疊變數，讓 Ghidra 正確辨識參數位置與局部變數，避免假碼出現錯誤的指標運算。

---

### 3. 作業

請自行編譯下列練習程式，載入 Ghidra 進行進階分析。不指定任何密碼或 flag，重點在於練習結構體重建、C++ 名稱還原、呼叫約定修正與腳本自動化。這些練習對應 crackmes.one 結構體重建題型、C++ reverse 題型，以及 picoCTF 逆向題中常見的自訂資料結構與加密上下文題型。

練習一：結構體重建（包含 padding 與 bit field，觀察 Data Type Manager 與 Structure Editor）

```c
#include <stdio.h>
#include <stdint.h>

typedef struct {
    uint8_t  flag_a : 1;
    uint8_t  flag_b : 1;
    uint8_t  flag_c : 1;
    uint8_t  reserved : 5;
    uint32_t magic;
    uint64_t timestamp;
    char     name[16];
} config_t;

int main() {
    config_t cfg = {0};
    cfg.flag_a = 1;
    cfg.magic = 0xDEADBEEF;
    cfg.timestamp = 1700000000;
    snprintf(cfg.name, sizeof(cfg.name), "ctf-course");
    printf("magic = 0x%x, name = %s\n", cfg.magic, cfg.name);
    return 0;
}
```

練習二：C++ 名稱修飾與類別成員函數（觀察 Demangler 與虛函數表）

```cpp
#include <iostream>
#include <string>

class Validator {
public:
    virtual ~Validator() {}
    virtual bool check(const std::string& input) = 0;
};

class LengthValidator : public Validator {
    size_t expected_len;
public:
    LengthValidator(size_t len) : expected_len(len) {}
    bool check(const std::string& input) override {
        return input.size() == expected_len;
    }
};

int main(int argc, char *argv[]) {
    if (argc < 2) {
        std::cout << "Usage: " << argv[0] << " <input>" << std::endl;
        return 1;
    }
    Validator *v = new LengthValidator(8);
    bool ok = v->check(argv[1]);
    std::cout << (ok ? "OK" : "FAIL") << std::endl;
    delete v;
    return 0;
}
```

練習三：呼叫約定與堆疊變數分析（觀察 x86-64 System V ABI，手動修正參數型別）

```c
#include <stdio.h>

int compute(int a, int b, int c, int d, int e, int f, int g, int h) {
    return a + b + c + d + e + f + g + h;
}

int main() {
    int r = compute(1, 2, 3, 4, 5, 6, 7, 8);
    printf("result = %d\n", r);
    return 0;
}
```

練習四：Ghidra Python 腳本自動化（批次處理交叉參考與註解）

```python
# 範例腳本：在當前程式中找出所有參考特定位址的指令，並加上註解
# 請根據實際分析目標修改位址與註解內容
currentAddress = currentProgram.getAddressFactory().getAddress("0x401000")
references = getReferencesTo(currentAddress)
for ref in references:
    fromAddr = ref.getFromAddress()
    setComment(fromAddr, "References target at " + currentAddress.toString(), False)
print("Processed", len(references), "references")
```

編譯指令範例（請在隔離環境中自行編譯與執行，僅用於本地練習）：

```bash
gcc -O2 -o practice1 practice1.c
g++ -O2 -o practice2 practice2.cpp
gcc -O2 -o practice3 practice3.c
```

觀察重點：
- 練習一：Ghidra 自動分析後，config_t 被辨識為什麼型別？bit field 與 padding 裡的欄位如何手動建立？假碼中的 `magic` 與 `timestamp` 是否正確對齊？
- 練習二：Demangler 後，虛函數表與 `LengthValidator::check(std::string)` 對應的函數名稱是什麼？虛函數呼叫透過什麼指令分派？
- 練習三：前六個整數參數依序放在哪些暫存器？第七、第八個參數經過堆疊傳遞嗎？手動修正 compute 的簽名後，假碼是否變得可讀？
- 練習四：Python 腳本能否批次為特定位址的參考來源加上註解？如何搭配 Script Manager 執行？

記得只在隔離環境（如虛擬機或容器）中執行你自己編譯的練習程式，不要下載或執行來源不明的二進位檔。

---

### 4. 分級提示

提示一（方向）：從 main 函數與關鍵字串開始，用 XRefs 反向追蹤到比較邏輯；對於結構體，先在 Data Type Manager 建立臨時型別，再套用到假碼變數上，觀察假碼是否變得可讀；C++ 題目優先用 Demangler 還原類別與成員函數名稱。

提示二（關鍵指令）：重點關注 Ghidra 的 Data Type Manager、Structure Editor、XRefs/Reference Tracker、Demangler 與 Script Manager；若假碼出現大量 `undefined4` 與位元組偏移，先修正結構體與呼叫約定，再重新反編譯。

<details>
<summary>參考作答（摺疊，不含挑戰密碼或 flag）</summary>

練習一：應該在 Structure Editor 中建立 config_t，把 flag_a/flag_b/flag_c 設為 bit field，補上 reserved 與 padding，magic 與 timestamp 欄位對齊後，假碼應顯示有意義的欄位名稱而非純偏移。

練習二：Demangler 後應能看到 `LengthValidator::check(std::string const&)` 與虛函數表（vtable）相關符號；虛函數呼叫通常透過從物件開頭讀取 vtable 指標，再呼叫偏移對應的函數指標。

練習三：依 x86-64 System V ABI，前六個參數依序在 RDI、RSI、RDX、RCX、R8、R9，第七、第八個參數經過堆疊；手動修正 compute(int, int, int, int, int, int, int, int) 後，假碼中的參數應以名稱出現。

練習四：Python 腳本可透過 getReferencesTo 取得參考來源，搭配 setComment 批次加註；在 Script Manager 中開啟或匯入腳本後執行，即可在一個位址的所有參考來源上加上相同註解。

以上僅為分析方向與 Ghidra 操作說明，不涉及任何實際挑戰的密碼或 flag。

</details>

---

### 5. 完成勾選

- [ ] 進階 Reverse 7 Ghidra 進階操作 已完成

---

[← 上一課：進階 Reverse 6 ARM64 基礎對照](lesson6.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 8 認出常見函式與加密迴圈 →](lesson8.html)