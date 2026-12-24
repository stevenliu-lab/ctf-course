---
layout: page
title: "R302：覆蓋率導向 fuzzing 深入（AFL++ / libFuzzer 調校）"
---

### 1. 概念講解

覆蓋率導向 fuzzing（Coverage-guided fuzzing）是目前最主流的自動化漏洞發現技術。與純隨機 fuzzing 不同，覆蓋率導向 fuzzer 會記錄程式執行過程中經過的基本區塊（basic block）或邊緣，優先保留那些能增加新覆蓋率的輸入案例，並對這些案例進行變種。這樣可以讓 fuzzer 更有效率地深入程式的複雜分支，發現隱藏在深層邏輯中的漏洞。

AFL++ 是目前最廣泛使用的覆蓋率導向 fuzzer 之一，它透過編譯時插桩（instrumentation）來追蹤程式的控制流程覆蓋率。使用 AFL++ 時，通常需要將目標程式與 afl-clang-fast 或 afl-gcc-fast 編譯，這樣編譯器會自動插入覆蓋率追蹤碼。啟動 fuzzing 後，AFL++ 會維護一個佇列（queue），儲存能發現新覆蓋率的輸入，並根據執行速度、當機歷史等因素決定變種策略。調校 AFL++ 包含選擇合適的編譯選項、設定合理的執行平行數、以及調整變種參數。

libFuzzer 則是 LLVM 專案中的一個內建 fuzzer，它以 process-in-process 的方式運行，每次執行只需呼叫目標函式，無需重新啟動程式，因此每秒可執行更多次數。libFuzzer 需要將目標程式與 `clang -fsanitize=fuzzer` 編譯，並提供一個 `LLVMFuzzerTestOneInput` 函式作為進入點。調校 libFuzzer 包含選擇合適的 sanitizer（AddressSanitizer、MemorySanitizer、UndefinedBehaviorSanitizer）、設定 corpus 目錄、以及控制最大輸入長度與執行時間。

無論使用 AFL++ 還是 libFuzzer，調校的核心原則都是讓 fuzzer 在合理時間內探索更多程式碼路徑。常見的調校方向包括：使用較小的初始 corpus 加速啟動、啟用 mutator 與 dictionary 加強變種效果、設定記憶體限制避免主機負載過高、以及定期將新發現的覆蓋率案例合併回 corpus。所有操作都應在自有權程式與隔離環境中進行，避免影響其他系統。

### 2. 指令與工具

- AFL++ 編譯：afl-clang-fast、afl-gcc-fast、afl-clang-fast++
- AFL++ 執行：afl-fuzz、afl-tmin、afl-cmin、afl-showmap、afl-whatsup
- libFuzzer 編譯：clang -fsanitize=fuzzer,address、clang++ -fsanitize=fuzzer
- libFuzzer 執行：./target_fuzzer corpus_dir -max_len=4096 -max_total_time=3600
- 覆蓋率分析：llvm-cov、gcov、lcov、AFL++ 的 afl-plot
- Sanitizer：-fsanitize=address、-fsanitize=memory、-fsanitize=undefined
- 字典與 mutator：afl++ 的 dictionary、libFuzzer 的 -dict 選項
- 隔離環境：Docker、Podman、systemd-nspawn

### 3. 作業

1. 將上一課的目標程式用 afl-clang-fast 與 AddressSanitizer 重新編譯，並確認執行無誤。
2. 準備一個包含 3-5 個合法輸入的種子 corpus，啟動 AFL++ fuzzing 並執行 15 分鐘。
3. 觀察 AFL++ 介面中的 executions per second 與 coverage 數值，記錄變化趨勢。
4. 將同一個目標用 libFuzzer 編譯，使用相同 corpus 進行 15 分鐘 fuzzing，並比較兩者的執行速度。
5. 將 AFL++ 發現的當機案例匯入 libFuzzer corpus，再次執行 libFuzzer，觀察是否能重現相同當機。

### 4. 分級提示

提示一：AFL++ 編譯時務必加入 `-fsanitize=address`，否則記憶錯誤可能不會導致可偵測的當機。

提示二：若 fuzzing 執行速度過低，檢查目標程式是否有過長的初始化邏輯，考慮在 harness 中將初始化與解析分離。

提示三：libFuzzer 的 corpus 目錄會自動儲存發現新覆蓋率的輸入，重複執行時可直接使用舊 corpus 繼續從之前的進度開始。

<details>
<summary>參考作答</summary>

1. 編譯指令範例：`afl-clang-fast -fsanitize=address -g -o target target.c harness.c`，執行 `./target seed_input` 確認不會立即當機。
2. 啟動 AFL++：`afl-fuzz -i corpus -o findings -x dictionary.dict -- ./target @@`，執行 15 分鐘後查看 `findings` 目錄。
3. AFL++ 介面會顯示 `execs/sec` 與 `total paths`，正常情況下 coverage 應隨時間上升並趨於平緩。
4. libFuzzer 編譯：`clang -fsanitize=fuzzer,address -g -o target_fuzzer target.c harness.c`，執行：`./target_fuzzer corpus -max_len=4096 -max_total_time=900`。
5. 將 AFL++ 的 `findings/cruses/` 中的檔案複製到 libFuzzer corpus，執行 `./target_fuzzer corpus`，觀察是否出現相同錯誤訊息。

</details>

### 完成前檢查清單

- AFL++ 與 libFuzzer 皆成功編譯目標程式
- 完成至少 15 分鐘的 AFL++ fuzzing 並記錄覆蓋率
- 完成至少 15 分鐘的 libFuzzer fuzzing 並比較執行速度
- 將 AFL++ 當機案例匯入 libFuzzer 並驗證可重現
- 所有操作在隔離環境中完成

[上一課：R301 0day 挖掘流程](lesson1.html) | [回專家目錄](../reverse-r3.html) | [下一課：R303 結構感知 fuzzing](lesson3.html)
