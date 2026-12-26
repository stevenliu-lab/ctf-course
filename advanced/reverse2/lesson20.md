---
layout: page
title: "R220：進階綜合挑戰（FLARE-On 後段題）"
---

### 1. 概念講解

FLARE-On 是由 Mandiant 與 Flame-on 團隊舉辦的逆向工程與惡意程式分析年度挑戰賽，題目設計著重實戰技巧與多層分析。
後段題目通常結合多種逆向技術，單靠其中一種方法很難完整解出，必須將靜態分析、動態除錯、混淆解開、加密解析與腳本自動化組合使用。
這類題目常模擬真實惡意程式行為，包括多層壓縮、自修改程式碼、反除錯檢查、網路通訊與自訂虛擬機，屬於綜合能力測驗。
學校只教 C++ 與 Linux 基礎，逆向中的系統原理（如執行緒、記憶體配置、系統呼叫、ELF/PE 結構）多數要靠課程與自學補足，後段題正是檢驗這些補足成果的場所。
後段題不會給明確題旨，分析者必須從程式行為推斷目標，例如找出驗證邏輯、還原隱藏字串、解出加密的 flag 生成規則。
混淆技術的目的是讓反組譯結果難以閱讀，常見手法包括控制流扁平化、指令替換、無意義指令插入與字串加密，逆向時需先識別再逐層還原。
反除錯檢查會偵測程式是否在除錯器中執行，常見做法包括檢查 ptrace 回傳值、偵測單步除錯旗標、檢查除錯器執行緒，理解其原理有助於決定是繞過還是在隔離環境中觀察。
常見誤解以為後段題一定需要昂貴商業工具，實際上 Ghidra、IDA Free、x64dbg、GDB 與 Python 等免費工具組合已足以處理大部分題目。
常見誤解以為只要找到 flag 就結束，實務上更應記錄每一層解開的過程，方便遇到類似題目時複用分析方法。
練習嚴格限於公開挑戰題與自己建立的無害練檔，不碰觸真實惡意樣本，不教繞過商業軟體授權或反作弊保護。

### 2. 指令與工具

下列範例僅適用於公開 CTF 挑戰題或自己編譯的無害練習檔，不得針對商業軟體、他人系統或真實惡意樣本進行未授權分析。

先用 file 與 readelf 檢視挑戰題檔案型別、架構與匯入函式，建立初步印象：

```bash
file challenge_bin
readelf -h challenge_bin
readelf -d challenge_bin | grep NEEDED
readelf -s challenge_bin | grep -E "scanf|printf|fopen|socket|connect|system|ptrace"
```

strings 可快速抓出可列印字串，尋找可疑的提示訊息、錯誤訊息或編碼後的資料：

```bash
strings -n 4 challenge_bin | grep -Ei "flag|wrong|correct|success|error|http|/tmp|key"
```

用 Ghidra 開啟檔案並進行自動分析，找出 main 與可疑函式，檢視控制流圖與字串參照，標記可能的驗證邏輯：

```bash
ghidra -project challenge_proj -import challenge_bin -process -deleteProject
```

在 Ghidra Script Manager 中執行自訂腳本，批次搜尋所有參考特定字串（例如 "Wrong"）的指令位址，縮小驗證分支範圍：

```python
target = "Wrong"
strings = currentProgram.getListing().getDefinedStrings(True)
for s in strings:
    if target in s.getValue():
        addr = s.getAddress()
        for ref in currentProgram.getReferenceManager().getReferencesTo(addr):
            print "0x{:x}".format(ref.getFromAddress().getOffset())
```

用 GDB 動態除錯練習檔，設定斷點於可疑函式，觀察執行時的暫存器、堆疊與記憶體內容（僅在隔離環境執行）：

```bash
gdb -q ./challenge_bin
(gdb) break main
(gdb) run
(gdb) info registers
(gdb) x/20i $pc
```

用 Python 處理提取出的編碼資料，例如嘗試 base64、XOR 或自訂編碼還原隱藏字串：

```python
import base64
data = "V2hlcmUgaXMgdGhlIGZsYWc/"
print base64.b64decode(data)
```

每一步分析後應記錄「靜態發現的函式、字串、匯入、動態觀察的行為、解開的編碼層級」，將結果對照驗證，避免遺漏隱藏分支。

### 3. 作業

1. 說明 FLARE-On 後段題為何需結合多種逆向技術，單靠靜態分析可能漏掉什麼（概念驗證題）。
2. 列舉三種常見混淆手法與一種常見反除錯檢查方式，並簡述各自目的（概念驗證題）。
3. 說明為什麼分析過程應記錄每一層解開的結果，而不只記錄最終 flag（概念驗證題）。
4. 對自己編譯的無害 C 練習檔執行 file、readelf 與 strings，列出檔案型別、匯入函式與可疑字串，並說明哪些與程式邏輯相關（實作題；僅限自己編譯的無害練習檔）。
5. 用 Ghidra 或 GDB 對公開 CTF 練習題或自己編譯的無害練習檔找出 main 與一個可疑函式，記錄其位址與控制流關係（實作題；僅限公開挑戰題或自己編譯的無害練習檔）。

### 4. 分級提示

提示一：後段題常將驗證邏輯拆散到多個函式，靜態分析可看到程式結構，動態除錯可觀察執行時的真實數值與分支，兩者需結合。

提示二：混淆手法如控制流扁平化會改變程式跳轉順序，反除錯檢查會偵測除錯器存在，先在靜態中識別這些模式，再決定手動還原或在隔離環境觀察。

提示三：先從 file 與 strings 取得檔案概觀與可疑字串，再用 Ghidra 鎖定 main 與可疑函式，最後用 GDB 驗證關鍵分支的執行數值，逐層縮小目標範圍。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 後段題常包含加密、混淆、反除錯與多層解壓縮，靜態分析只能看到程式結構，會漏掉執行時才解密的資料、條件觸發的隱藏功能與反除錯行為，需配合動態除錯驗證。
2. 混淆手法包括控制流扁平化（讓跳轉順序難以追蹤）、指令替換（用等效但難讀指令取代原指令）、字串加密（隱藏可疑關鍵字）；反除錯檢查常見做法是呼叫 ptrace 並檢查回傳值，若回傳 -1 且 errno 為 EPERM 表示偵測到除錯器。
3. 記錄每一層解開過程可讓你回溯錯誤、複用分析方法處理類似題目，且能證明每個 flag 字元的來源，避免僅憑猜測得出結果。
4. file 顯示檔案型別與架構，readelf -d 顯示連結的共享函式庫（如 libc），strings 顯示可列印字串，其中「正確/錯誤提示」、「金鑰相關詞彙」通常與驗證邏輯相關，需在反組譯中確認被何處參考。
5. main 通常是程式進入點，可疑函式可能負責驗證、解密或網路通訊，在 Ghidra 中找到兩者位址後檢查 main 是否呼叫該函式，以及該函式的控制流分支與字串參照。

</details>

### 完成前檢查清單

- 已理解 FLARE-On 後段題需結合多種逆向技術的原因
- 已列舉三種混淆手法與一種反除錯檢查方式及其目的
- 已說明記錄每一層解開過程的重要性
- 已對自己編譯的無害練習檔執行 file、readelf 與 strings，並分析結果
- 已用 Ghidra 或 GDB 找出 main 與可疑函式，並記錄位址與控制流關係
- 所有練習僅限公開 CTF 挑戰題或自己編譯的無害練習檔，未碰觸真實惡意樣本或商業軟體


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：FLARE-On 後段綜合題。拆解切入：先排題目層次：外殼、變換、比對各一層，一層一層拆，不要同時打全部。
配套練習在 ctf-labs 的 `r220/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R219](lesson19.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R221](lesson21.md)
