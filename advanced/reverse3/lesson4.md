---
layout: page
title: "R304：瀏覽器漏洞研究（V8 JIT 深入）"
---

### 1. 概念講解

V8 是 Chrome 與 Node.js 使用的 JavaScript 引擎，為了讓腳本執行速度接近原生程式碼，它採用即時編譯（JIT）架構。

Ignition 解譯器先將 JavaScript 原始碼轉譯為位元組碼並執行，同時在背景蒐集型別回饋資訊。

Sparkplug 與 TurboFan 則根據這些回饋，將被頻繁呼叫的熱門函式編譯成優化後的機器碼。

JIT 編譯器的核心假設是「物件型別與結構會保持穩定」，因此它會根據 Hidden Class（隱藏類別）與 Elements Kind（元素種類）推測屬性偏移。

推測成立時，程式碼可以直接存取記憶體位置，不需每次都執行型別檢查與查表，這大幅提升效能。

當執行期間型別突然改變，這些優化假設就不成立，V8 必須執行去優化（Deoptimization），將控制權交回解譯器並重新編譯。

「推測型別 → 優化編譯 → 假設失敗 → 去優化」的循環，正是瀏覽器 JIT 漏洞研究的重點區域。

常見的研究對象包括邊界檢查消除（Bounds Check Elimination, BCE）導致的越界存取。

型別混淆（Type Confusion）會造成記憶體被以錯誤型別解讀，進而導致資訊外泄或記憶體損壞。

JIT 編譯出的機器碼若與執行期物件狀態不一致，也可能觸發 Use-After-Free 或類型混淆。

研究這些問題的目的，在於理解編譯器最佳化如何與記憶體安全互動。

學習者應重點在於受控環境下重現崩潰，並透過偵錯工具分析崩潰根本原因。

所有實驗必須在本機建置的 V8 引擎、d8 命令列殼層或隔離的虛擬機中進行。

絕不針對真實使用者的瀏覽器、線上網站或任何未經授權的目標進行攻擊與探測。

建議搭配偵錯建置（Debug build）與 AddressSanitizer，降低誤傷與擴散風險。

### 2. 指令與工具

建置 V8：使用 `depot_tools` 與 `gclient` 取出 V8 原始碼，再以 `gn` 與 `ninja` 編譯。

設定偵錯建置：`gn args out.gn/x64.debug`，填入 `is_debug=true v8_enable_pointer_compression=false v8_enable_sandbox=false`，利於偵錯與記憶體配置分析。

執行 JavaScript：`d8 test.js`，使用 d8 命令列殼層在本機運行腳本，觀察編譯與執行行為。

追蹤去優化：`d8 --trace-deopt --trace-bailout test.js`，觀察哪些函式因型別假設失敗而去優化。

偵錯崩潰：`gdb --args d8 test.js` 或 `lldb -- d8 test.js`，在崩潰時檢查暫存器、堆疊與指令指標。

反組裝 JIT 碼：`d8 --print-code test.js`，查看 TurboFan 編譯出的機器碼與邊界檢查是否被消除。

記憶體檢查：編譯時啟用 AddressSanitizer（`is_asan=true`），在越界或使用後釋放時快速定位錯誤位置。

測試框架：使用 `tools/run-tests.py --mjsunit` 或 `nit` 執行 V8 內建測試，確認建置正常。

版本控制：`git bisect` 定位引致崩潰的提交，了解變更對 JIT 行為的影響。

### 3. 作業（3-5題）

1. 使用 d8 編寫一段觸發型別回饋變更的 JavaScript，搭配 `--trace-deopt` 觀察去優化發生點，並說明為什麼去優化對記憶體安全重要。
2. 建置偵錯版 V8，撰寫導致邊界檢查消除（BCE）越界讀取的腳本，搭配 AddressSanitizer 確認崩潰位置，並解釋假設失敗的機制。
3. 使用 `--print-code` 檢視一個存取物件屬性的函式機器碼，找出 Hidden Class 檢查與屬性偏移的指令，說明型別混淆可能發生的條件。
4. 以 `gdb` 或 `lldb` 捕捉 d8 崩潰現場，檢查 EIP/RIP 指向的記憶區是否屬於 JIT 編譯代碼區，並分析崩潰根本原因。
5. 撰寫一份研究報告，記錄你在隔離虛擬機中重現一個 JIT 崩潰的完整過程，包括建置參數、觸發腳本與偵錯紀錄。

### 4. 分級提示

提示一：關注 TurboFan 如何根據型別回饋刪除邊界檢查，假設失敗後會發生什麼。

提示二：使用 `--print-code` 對比正常與觸發崩潰的腳本，找出指令差異與記憶體存取位置。

提示三：搭配 AddressSanitizer 與偵錯建置，從崩潰堆疊反推哪個 JIT 假設被違反，再設計最小化觸發腳本。

<details>
<summary>參考作答（摺疊）</summary>

作業 1：建立一個先傳入整數、後傳入字串的函式，Ignition 與 Sparkplug 會先優化為整數路徑，傳入字串時型別假設失敗觸發 Deoptimization，控制權交回解譯器重新編譯。這顯示 JIT 優化會依賴執行期假設，假設失敗需安全回退，否則易造成記憶體解讀錯誤。

作業 2：使用 `let arr = [1,2,3]; arr[100000]` 或在 JIT 優化後改變陣列長度，搭配 `--trace-bailout` 與 ASan，可在越界讀取時得到明確錯誤訊息與堆疊，說明 BCE 過度消除邊界檢查的風險。

作業 3：`--print-code` 輸出中會看到 `Movq` 加上屬性偏移與 Hidden Class 比對指令；若物件在執行期切換 Hidden Class，JIT 代碼仍用舊偏移存取，即為型別混淆可能發生的條件。

作業 4：崩潰時 RIP 若落在 `d8` 分配的可執行記憶區（JIT code range），說明問題出在編譯機器碼；若落在堆積，則可能是物件 Use-After-Free。需結合 `--print-code` 與 ASan 報告判斷。

作業 5：報告應包含建置命令（gn args 與參數）、觸發腳本、崩潰訊息、偵錯輸出、根本原因分析與修正或緩解建議，全部在隔離虛擬機中完成。

</details>

完成前檢查清單

- 已在隔離虛擬機或本機沙盒中建置偵錯版 V8 並能執行 d8
- 已使用 `--trace-deopt` / `--trace-bailout` 觀察去優化行為
- 已搭配 AddressSanitizer 確認越界或使用後釋放崩潰
- 已以 `--print-code` 檢視 JIT 機器碼與 Hidden Class 檢查
- 已以 gdb 或 lldb 捕捉並分析至少一個崩潰現場
- 未針對任何線上網站或真實使用者瀏覽器進行攻擊與探測

---

**上一課：** [lesson3](./lesson3.md)　｜　**回專家目錄：** [../reverse-r3.html](../reverse-r3.html)　｜　**下一課：** [lesson5](./lesson5.md)

---
