---
layout: page
title: "R215：fuzzing 入門（AFL++、覆蓋率導向）"
---

### 1. 概念講解

模糊測試（Fuzzing）是自動產生大量輸入並餵給目標程式，觀察是否發生崩潰、凍結或異常行為，以發現安全漏洞的技術。
純隨機模糊測試幾乎無法進入程式深層的分支，因為隨機輸入很難滿足複雜的條件判斷，大部分測試都停留在程式入口附近。
覆蓋率導向模糊測試（Coverage-guided Fuzzing）存在的原因是透過回饋機制，優先保留那些能觸碰「新分支（edge）」的輸入，逐步推向程式深處。
AFL++ 會在編譯時插桩（instrumentation），在每個基本區塊的邊界插入記錄程式碼，讓 fuzzer 知道哪些 edge 被觸及，這就是它能引導測試的關鍵。
插桩需要特別的編譯器 wrapper（如 afl-clang-fast++），因為一般編譯器不會插入覆蓋率記錄程式碼，目標程式必須重新編譯才能使用 AFL++。
AFL++ 的基本運作是：從種子（seed）開始，變異（mutate）輸入、執行目標程式、檢查是否觸及新 edge，若有則將該輸入保存為新種子，重複此過程。
Corpus（隊列）儲存所有發現過新覆蓋率的輸入，crashes 目錄儲存導致程式崩潰的輸入，hangs 目錄則儲存導致程式無回應（超時）的輸入。
持續模式（Persistent Mode）讓目標程式在同一個進程內重複執行多次測試，省去每次 fork 與 exec 的開銷，速度可比一般模式快許多倍。
對逆向來說，fuzzing 可用來找出二進位漏洞（如堆疊緩衝區溢出、use-after-free），並產生可重現崩潰的輸入當作 PoC（概念驗證）。
常見誤解：以為 fuzzing 能找出所有漏洞，實則 fuzzing 只能找到能透過輸入觸發的問題，邏輯漏洞或需要特定狀態的漏洞較難被發現。
常見誤解：以為 fuzzing 必須有原始碼，實則 AFL++ 也支援 QEMU 模式對二進位檔進行插桩，無原始碼也可模糊測試（但速度較慢）。
常見誤解：以為 crash 一定可以發展成 exploit，實則許多 crash 僅是拒絕服務（DoS），是否可利用需進一步分析記憶體與控制流。
練習時應只針對自己編譯的無害程式或公開 CTF 題目進行 fuzzing，不得對真實服務、商業軟體或他人系統進行未經授權的模糊測試。
編譯練習程式時可故意留下邊界檢查缺失（如未檢查長度直接 memcpy），讓 fuzzer 更容易找到崩潰，但這僅是教學用，不該出現在實際產品中。
fuzzing 產生的 crash 輸入通常很大且含雜訊，可用 afl-tmin 進行最小化，縮小到仍能觸發崩潰的最小位元組，方便後續除錯與分析。
在分析 crash 時，可用 gdb/lldb 搭配 crash 輸入重現崩潰，查看程式崩潰的位址、暫存器與呼叫堆疊，判斷漏洞類型。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害練習程式，或公開 CTF 題目，不得對真實服務、商業軟體或他人系統進行未經授權的模糊測試。
先確認 AFL++ 編譯器 wrapper 是否可用，afl-clang-fast++ 是常見的 C++ 插桩編譯器：

```bash
which afl-clang-fast++ || which afl-gcc-fast
```

用 AFL++ wrapper 編譯練習程式，啟用插桩，讓 fuzzer 能記錄觸及的 edge（Linux 上執行）：

```bash
afl-clang-fast++ -o practice_parser practice_parser.c
```

準備種子輸入與輸出目錄，啟動覆蓋率導向模糊測試，@@ 會被 AFL++ 替換為目前測試的輸入檔路徑：

```bash
mkdir -p seeds out
echo -n "AAAA" > seeds/seed1.bin
afl-fuzz -i seeds -o out -- ./practice_parser @@
```

fuzzing 運行中，可觀察 terminal 顯示的執行速度、發現的覆蓋率與隊列數量，每找到新 edge 就會將該輸入加入隊列。
查看 fuzzing 期間發現的崩潰輸入，crashes 目錄下的檔案即為導致程式崩潰的輸入：

```bash
ls out/crashes/
```

將崩潰輸入最小化，縮小到仍能觸發崩潰的最小位元組，移除無關雜訊，方便後續分析：

```bash
afl-tmin -i out/crashes/id:000001 -o crash_min.bin
```

用 xxd 檢視最小化後的崩潰輸入內容，觀察哪些位元組對崩潰有影響：

```bash
xxd crash_min.bin
```

用 gdb 搭配崩潰輸入重現崩潰，查看崩潰位址、暫存器與呼叫堆疊，判斷漏洞可能的類型：

```bash
gdb --args ./practice_parser crash_min.bin
(gdb) run
(gdb) backtrace
(gdb) info registers
```

若目標程式沒有原始碼，AFL++ 也支援 QEMU 模式進行二進位插桩，但速度較慢，僅供概念參考：

```bash
afl-qemu-trace -o trace_out ./closed_source_binary seed.bin
```

每一步分析後應記錄「編譯是否啟用插桩、發現多少新 edge、crashes 目錄有什麼、最小化後輸入長度、崩潰位址在哪」，比無目標地亂輸入更有效率。
不要對他人伺服器、商業軟體或未經授權的系統進行模糊測試，這可能觸法，練習請限定在自己編譯或公開 CTF 題目。

### 3. 作業

1. 解釋覆蓋率導向模糊測試與純隨機模糊測試的差別，並說明為什麼前者更容易找到深層漏洞（概念驗證題）。
2. 說明 AFL++ 插桩的目的，以及為什麼編譯目標程式時需要使用 afl-clang-fast++ 而非一般 g++（概念驗證題）。
3. 說明持續模式（Persistent Mode）比一般模式快的原因，以及它省去了什麼開銷（概念驗證題）。
4. 撰寫一個自訂二進位格式解析的 C 程式（故意留下邊界檢查缺失），用 afl-clang-fast++ 編譯後執行 afl-fuzz，找出至少一個 crash 輸入（實作題；僅限本機無害練習程式）。
5. 用 afl-tmin 將 crash 輸入最小化，再用 xxd 與 gdb 查看崩潰發生位址與輸入內容，說明漏洞可能的類型（實作題）。

### 4. 分級提示

提示一：覆蓋率回饋讓 fuzzer 優先保留能觸碰新 edge（新分支）的輸入，逐步推向程式深層，而純隨機測試大部分輸入都卡在入口附近。
提示二：插桩會在編譯時插入記錄 edge 被觸及的程式碼，所以目標程式必須用 afl-clang-fast++ 這類 wrapper 重新編譯，一般 g++ 不會插入這些記錄。
提示三：持續模式在同一個進程內重複執行測試，省去每次 fork 子行程與 exec 新程式的開銷，因此每秒可執行更多測試。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 覆蓋率導向模糊測試會紀錄哪些 edge 被觸及，並優先保留能發現新覆蓋率的輸入，逐步深入程式；純隨機測試沒有回饋，大部分隨機輸入無法通過複雜條件判斷，難以到達深層邏輯。
2. 插桩的目的是在每個基本區塊邊界插入記錄程式碼，讓 fuzzer 知道哪些 edge 被觸及；afl-clang-fast++ 是經過修改的編譯器 wrapper，會自動插入這些記錄，而一般 g++ 不會，所以必須用 wrapper 編譯。
3. 持續模式讓目標程式在同一個進程內重複執行多次測試，避免每次都 fork 子行程與 exec 載入新程式，省去了行程建立與程式載入的開銷，速度顯著更快。
4. 練習程式可故意在解析長度欄位後直接 memcpy 而不檢查邊界，fuzzer 產生過長輸入即會導致緩衝區溢出崩潰，crashes 目錄會出現對應輸入檔。
5. 將 crash 輸入用 afl-tmin 最小化後，用 xxd 可看到剩餘的關鍵位元組，再用 gdb run 重現崩潰，backtrace 與 info registers 可查看崩潰位址、暫存器與呼叫堆疊，常見為緩衝區溢出導致的段錯誤（segmentation fault）。

</details>

### 完成前檢查清單

- 已理解覆蓋率導向模糊測試、插桩與持續模式的原理與差別
- 已用 afl-clang-fast++ 編譯自己的無害練習程式，並執行 afl-fuzz 找出 crash 輸入
- 已用 afl-tmin 最小化 crash 輸入，並搭配 xxd 與 gdb 分析崩潰
- 作業 1-5 題皆已完成，且未複製其他人的答案
- 未對真實服務、商業軟體或他人系統進行未經授權的模糊測試，所有練習皆使用自己編譯或公開 CTF 題目


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：fuzzing 賽題。拆解切入：harness 品質決定一切：輸入格式、覆蓋率回饋、字典，先讓 fuzzer 跑得動再談挖洞。
配套練習在 ctf-labs 的 `r215/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R214](lesson14.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一套：專家 Reverse →](../reverse-r3.html)
