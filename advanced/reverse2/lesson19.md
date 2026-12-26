---
layout: page
title: "R219：寫自己的分析工具（Ghidra script / IDAPython）"
---

### 1. 概念講解

逆向分析常會重複做同樣的動作，例如重複搜尋字串參照、批次重命名函式、自動標記可疑呼叫，這些人工操作耗時且容易遺漏。
寫自己的分析工具就是把這些重複步驟自動化，讓工具幫你處理機械性工作，你專注在邏輯判斷與關鍵決策上。
Ghidra script 與 IDAPython 分別是 Ghidra 與 IDA Pro 提供的自動化介面，能直接操作反組譯結果、控制流圖與符號表。
寫腳本不代表不需要懂反組譯，反而更需要懂程式結構，否則你不知道該自動化什麼，也無法判斷腳本輸出是否正確。
自動化工具存在的原因是逆向專案規模越來越大，手動逐個檢查函式已經不切實際，尤其是面對大量函式或多個樣本時。
常見誤解以為寫 Ghidra script 或 IDAPython 需要精通 Java 或 C++，實際上 Ghidra 支援 Jython（Python 語法），IDAPython 也是 Python，具備基礎 Python 即可上手。
常見誤解以為腳本能自動「解出」程式，腳本只能依照你設定的規則處理資料，邏輯推斷與安全性判斷仍須人工完成。
在 CTF 或實務分析中，寫小工具可大幅縮短分析時間，例如批次找出所有解密函式呼叫、自動標記反除錯檢查、產出可重複使用的分析報告。
腳本開發應循序漸進：先手動分析一個範例，確認規律，再把規則寫成腳本，最後在多個類似樣本上驗證。
工具本身無善惡，寫分析腳本屬於防守性與研究性用途，不得用於未授權的系統入侵或繞過商業軟體授權。

### 2. 指令與工具

下列範例僅適用於自己編譯或公開 CTF 挑戰的無害練習檔，不得針對商業軟體、他人系統或惡意樣本進行未授權分析。

Ghidra 頭腳本範例（Jython），列出目前程式中所有匯出函式名稱與位址：

```python
from ghidra.program.model.symbol import SymbolType

listing = currentProgram.getListing()
symbols = listing.getSymbols(True)
count = 0
for sym in symbols:
    if sym.getSymbolType() == SymbolType.FUNCTION:
        addr = sym.getAddress()
        name = sym.getName()
        print "0x{:x} {}".format(addr.getOffset(), name)
        count += 1
print "共找到 {} 個函式符號".format(count)
```

將上述腳本儲存為 list_functions.py，在 Ghidra 的 Script Manager 中開啟檔案並點擊執行，輸出會顯示在 Script Manager 視窗下方。
每行輸出代表一個函式，你可依名稱關鍵字（如 check、verify、decrypt）篩選出可疑函式，再進入反組譯檢視。

IDAPython 範例，列出目前 idb 中所有函式名稱與起始位址：

```python
import idautils
import idc

count = 0
for ea in idautils.Functions():
    name = idc.GetFunctionName(ea)
    print "0x{:x} {}".format(ea, name)
    count += 1
print "共找到 {} 個函式".format(count)
```

在 IDA 中按 Shift+F2 開啟腳本檔案，或將腳本放入 plugins 目錄後從 File > Script file 執行，輸出會顯示在輸出視窗。
每一行輸出都對應一個函式，你可將名稱複製後在 Functions 視窗中搜尋，快速跳到對應反組譯碼。

Ghidra 腳本範例，搜尋所有參考特定字串（例如 "Wrong flag"）的指令位址，協助定位驗證邏輯：

```python
from ghidra.app.cmd.string import CreateString

target = "Wrong flag"
strings = currentProgram.getListing().getDefinedStrings(True)
found = 0
for s in strings:
    if target in s.getValue():
        addr = s.getAddress()
        refs = currentProgram.getReferenceManager().getReferencesTo(addr)
        for ref in refs:
            print "0x{:x} 參考字串 {}".format(ref.getFromAddress().getOffset(), target)
            found += 1
print "共找到 {} 處參考".format(found)
```

執行後檢查每個參考位址，判斷該位址是在比對輸入、顯示錯誤訊息，還是其他用途，進而鎖定驗證函式。

### 3. 作業

1. 說明 Ghidra script 與 IDAPython 分別適用於哪些工具，以及兩者共同使用什麼程式語言撰寫（概念驗證題）。
2. 為什麼寫分析腳本前應先手動分析一個範例並確認規律，而不是直接寫腳本處理所有樣本（概念驗證題）。
3. 列舉兩個適合自動化的逆向重複動作，並說明自動化後能解決什麼問題（概念驗證題）。
4. 編譯一個包含兩個以上函式的無害 C 練習檔，用 Ghidra 開啟並執行 list_functions.py 範例腳本，列出所有函式名稱與位址，並指出哪一個是 main（實作題；僅限自己編譯的無害練習檔）。
5. 用 IDAPython 或 Ghidra script 找出練習檔中所有參考特定字串（例如提示訊息）的指令位址，並說明每個位址可能對應的用途（實作題；僅限自己編譯的無害練習檔）。

### 4. 分級提示

提示一：Ghidra script 使用 Jython（Python 語法），IDAPython 也是 Python，兩者都能直接存取反組譯結果、函式列表與字串參照。

提示二：自動化適合處理「重複、規則明確、資料量大」的任務，例如批次列出函式或搜尋字串參照；複雜的邏輯推斷仍須人工判斷。

提示三：先在 Ghidra/IDA 手動找到一個目標函式或字串參照，記下它的名稱與位址，再寫腳本用相同規則去批次尋找，這樣才能驗證腳本輸出是否正確。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. Ghidra script 適用於 Ghidra，IDAPython 適用於 IDA Pro，兩者皆使用 Python 語法（Ghidra 為 Jython）。
2. 先手動分析能確認目標規律是否正確，若直接寫腳本處理所有樣本，規則錯誤會導致大量錯誤輸出且難以偵錯。
3. 範例包括批次列出所有函式名稱（解決人工逐個記錄的耗時問題）、批次搜尋特定字串參照（快速定位驗證或錯誤訊息相關程式碼）。
4. 編譯後在 Ghidra 開啟檔案，在 Script Manager 執行 list_functions.py，輸出會顯示所有函式位址與名稱，main 通常是進入點或名稱為 main 的函式。
5. 腳本會列出所有參考該字串的指令位址，若字串是「錯誤訊息」，參考位址可能位於驗證失敗後的分支；若字串是提示訊息，參考位址可能位於使用者輸入處理後的輸出邏輯。

</details>

### 完成前檢查清單

- 已理解 Ghidra script 與 IDAPython 的適用工具與撰寫語言
- 已說明寫腳本前先手動分析範例的重要性
- 已列舉兩個適合自動化的逆向重複動作
- 已用 Ghidra 對自己編譯的無害練習檔執行 list_functions.py，並找出 main 函式
- 已用腳本找出練習檔中參考特定字串的位址，並說明可能用途
- 所有練習僅限自己編譯或公開 CTF 無害練習檔，未碰觸商業軟體或他人系統


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：工具自製題。拆解切入：重複手動步驟超過三次就寫 script，賽題考的是把分析自動化而不是手速。
配套練習在 ctf-labs 的 `r219/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R218](lesson18.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R220](lesson20.md)
