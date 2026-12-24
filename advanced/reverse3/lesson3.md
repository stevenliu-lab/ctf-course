---
layout: page
title: "R303：結構感知 fuzzing（grammar / mutator 自寫）"
---

### 1. 概念講解

傳統的位元級或位元組級 fuzzing 對結構化輸入格式（如 JSON、XML、圖片檔案、通訊協定封包）效率較低，因為隨機變種很難破解檔案的 magic number、檢查碼或長度欄位，導致大部分輸入在程式的早期解析階段就被拒絕，無法深入到更複雜的邏輯分支。結構感知 fuzzing（Structure-aware fuzzing）透過了解輸入格式的語法與語義，產生符合結構規範的變種，顯著提高 fuzzing 的覆蓋率與漏洞發現效率。

結構感知 fuzzing 主要分為兩類：基於文法（grammar-based）與基於自訂變種器（custom mutator）。文法-based fuzzing 使用正式文法（如 EBNF）描述輸入格式，根據文法規則生成合法的測試案例，適合語法嚴格的格式。自訂變種器則是在 AFL++ 或 libFuzzer 的框架下，編寫專屬的變種邏輯，了解特定欄位的意義（例如只變種資料負載而不變種長度欄位，或同時更新檢查碼），讓變種後的輸入仍能通過程式的結構驗證。

自寫 mutator 時，需要熟悉目標格式的規格文件，識別哪些欄位是關鍵結構（如長度、類型、檢查碼），哪些是可安全變種的資料區。變種策略可以包括位元翻轉、欄位替換、結構重組、長度擴展與縮減等。為了避免產生無效輸入，mutator 應在變種後重新計算檢查碼或更新長度欄位。所有結構感知 fuzzing 的實驗都應在自有權程式與隔離環境中進行，並只針對你擁有權限的檔案格式或協定進行測試。

### 2. 指令與工具

- AFL++ 自訂 mutator：afl-clang-fast 與 `afl_custom_mutator` 介面、libFuzzer 的 `LLVMFuzzerCustomMutator`
- 文法工具：Bison、Flex、ANTLR、Lark、Python pyparsing
- 序列化格式：JSON、XML、Protobuf、MessagePack、CBOR
- 二進制分析：010 Editor、Kaitai Struct、binwalk、xxd
- 編譯與偵錯：clang、gcc、AddressSanitizer、gdb
- 隔離環境：Docker、Podman、QEMU

### 3. 作業

1. 選擇一個自有權的小型二進制檔案格式，使用 Kaitai Struct 或 010 Editor 分析其結構，列出 magic number、長度欄位與檢查碼位置。
2. 編寫一個 Python 腳本，根據該格式產生 10 個合法的測試案例作為初始 corpus。
3. 為 AFL++ 編寫一個自訂 mutator，僅變種資料負載欄位，並在變種後重新計算檢查碼。
4. 使用自訂 mutator 對目標程式進行 20 分鐘 fuzzing，並與不使用 mutator 的結果比較覆蓋率。
5. 撰寫分析報告，說明結構感知 fuzzing 如何幫助繞過結構驗證，並列出發現的任何當機案例。

### 4. 分級提示

提示一：分析檔案結構時，優先尋找開頭的 magic number 與緊隨其後的長度欄位，這兩者通常是程式結構驗證的第一道關卡。

提示二：自訂 mutator 中，變種資料負載時應同步更新長度欄位與檢查碼，否則大部分變種輸入會在解析階段被拒絕。

提示三：若覆蓋率沒有顯著提升，檢查 mutator 是否過於保守，嘗試增加結構重組或欄位擴展的變種策略。

<details>
<summary>參考作答</summary>

1. 使用 Kaitai Struct 編寫 .ksy 檔案描述格式，或使用 010 Editor 的範本檢視二進制結構，記錄 magic number（如前 4 位元組）、長度欄位偏移與檢查碼演算法。
2. Python 腳本可使用 `struct` 模組建立二進制檔案，包含正確的 magic number、長度與檢查碼，產生 10 個不同長度的測試案例。
3. AFL++ custom mutator 實作 `size_t afl_custom_mutator(uint8_t *buf, size_t buf_size, ...)`，在其中隨機選擇資料位元組進行翻轉，然後重新計算檢查碼並寫回對應欄位。
4. 啟動 AFL++：`afl-fuzz -i corpus -o findings -L mutator.so -- ./target @@`，比較 `findings` 目錄中的 queue 數量與覆蓋率趨勢。
5. 報告應包含結構分析過程、mutator 設計、覆蓋率比較數據，以及任何當機案例的最小化與根本原因分析。

</details>

### 完成前檢查清單

- 完成目標檔案格式的結構分析並記錄關鍵欄位
- 產生至少 10 個合法的初始測試案例
- 編寫並編譯自訂 mutator
- 完成至少 20 分鐘的結構感知 fuzzing
- 比較與不使用 mutator 的覆蓋率差異
- 所有操作在隔離環境中完成，針對自有權格式進行

[上一課：R302 覆蓋率導向 fuzzing 淩入](lesson2.html) | [回專家目錄](../reverse-r3.html) | [下一課：無]
