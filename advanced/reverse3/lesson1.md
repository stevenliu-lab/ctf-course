---
layout: page
title: "R301：0day 挖掘流程（選目標、建 harness、跑 fuzzing）"
---

### 1. 概念講解

0day 挖掘是指在廠商尚未發布補丁之前，發現並驗證軟體中未知的安全漏洞。整個流程的核心目標，不是直接攻擊真實系統，而是在自有權的程式或隔離環境中，發現可能存在於同類程式中的缺陷。這類工作必須嚴格限定在你擁有合法權限的標的上，例如自研程式、授權測試的設備，或是專門搭建的測試實驗室。

選擇目標是流程的第一步，也是最關鍵的步驟。不適合的目標會浪費大量時間，而適合的目標通常具備幾個特徵：程式碼規模適中、輸入介面清楚、執行環境可控。對於初學者，建議從命令列工具、檔案解析程式或網路服務的小型實作版本開始，避免直接挑選龐大的商業軟體或雲端服務。選定目標後，應先閱讀文件、執行該程式、觀察其輸入輸出行為，建立對攻擊面的初步認識。

接下來是建構 harness，即連接 fuzzer 與目標程式的橋樑。Harness 的工作是將 fuzzer 產生的輸入資料，安全地傳遞給目標程式的解析函式，並在程式崩潰時捕捉回報。一個好的 harness 應該將目標程式的初始化與解析邏輯分開，讓 fuzzer 能快速重複執行單一輸入，而不需要每次都重新啟動整個程式。在隔離環境中編譯 harness 與目標，並使用位址清理器（AddressSanitizer）等工具協助偵測記憶錯誤。

最後是跑 fuzzing。將 harness 編譯成可被 fuzzer 呼叫的形式後，啟動 fuzzer 產生大量變種輸入，持續監控程式的執行狀態。當程式發生段違規（segmentation fault）、中止（abort）或記憶錯誤時，fuzzer 會將對應的輸入儲存為當機案例（crash case）。開發者接著需要對這些案例進行最小化與根本原因分析，確認是否為真正的漏洞，而非環境問題。整個過程應在虛擬機或容器中進行，避免影響主機系統。

### 2. 指令與工具

- 目標選擇：file、strings、ldd、objdump、readelf、 strace、ltrace
- 編譯與除錯：gcc、clang、gdb、make、cmake、AddressSanitizer（-fsanitize=address）
- Fuzzer：AFL++、libFuzzer、Honggfuzz
- 隔離環境：Docker、Podman、VirtualBox、QEMU
- 輸入最小化：afl-tmin、libFuzzer 的 -minimize_crash
- 碰撞分析：gdb、addr2line、objdump、crashwalk

### 3. 作業

1. 在虛擬機中安裝一個開源的小型檔案解析程式，並用 strings 與 file 觀察其可執行檔特性，列出可疑的輸入處理函式。
2. 為該程式編寫一個 C 語言 harness，讀取命令列參數作為輸入檔案，呼叫目標解析函式，並用 AddressSanitizer 編譯。
3. 使用 AFL++ 或 libFuzzer 對該 harness 進行 10 分鐘的 fuzzing，並記錄發現的當機案例數量。
4. 將任一當機案例用 afl-tmin 最小化，再用 gdb 分析當機發生的函式與記憶位址。
5. 撰寫一份簡報，說明該當機是否為真正的記憶錯誤，並提出修復建議。

### 4. 分級提示

提示一：目標程式應選擇輸入格式單純，且容易在本地編譯執行的程式，避免需要網路連線或特殊硬體的軟體。

提示二：Harness 中應將目標程式的解析邏輯包裝成可重複呼叫的函式，避免每次輸入都重新初始化整個程式，以提升 fuzzing 效率。

提示三：當發現當機案例時，先用 gdb 確認當機位置，再用 afl-tmin 減少輸入大小，最後確認錯誤是否可重現，才能判定為真正漏洞。

<details>
<summary>參考作答</summary>

1. 使用 `file` 查看可執行檔類型，`strings` 提取可疑字串，`objdump -d` 反組譯尋找解析邏輯，常見輸入處理函式名稱包含 `parse`、`read`、`load` 或 `process`。
2. harness 範例：`int main(int argc, char** argv) { FILE* f = fopen(argv[1], "rb"); ... target_parse(f); ... }`，編譯指令為 `gcc -fsanitize=address -g -o target target.c harness.c`。
3. 啟動 AFL++：`afl-fuzz -i input_corpus -o findings -- ./target_harness @@`；啟動 libFuzzer：`./target_harness input_corpus`。
4. `afl-tmin -i crash_case -o minimized_case -- ./target_harness @@`，然後 `gdb ./target_harness minimized_case` 查看當機堆疊。
5. 若當機位於記憶讀取越界、使用後釋放或整數溢位導致的緩衝區溢位，則視為真正漏洞；修復方式包括加入邊界檢查、使用安全函式或釋放後置零指標。

</details>

### 完成前檢查清單

- 在隔離環境中完成所有操作
- 目標程式為自有權或授權測試的軟體
- 成功編譯並執行 harness
- 記錄至少一個當機案例
- 用 gdb 分析當機原因並提出修復建議

[上一課：無] | [回專家目錄](../reverse-r3.html) | [下一課：R302 覆蓋率導向 fuzzing 淩入](lesson2.html)
