---
layout: page
title: "R214：瀏覽器引擎逆向概念（V8 / JavaScriptCore）"
---

### 1. 概念講解

現代瀏覽器引擎由多個模組組成，包括 JavaScript 引擎（V8 或 JavaScriptCore）、DOM/CSS 引擎、網路模組與渲染管線，逆向時需先區分哪一層包含要分析的邏輯。
V8 是 Google 開發的 JavaScript 引擎，被 Chrome 與 Node.js 使用，JavaScriptCore 則是 Apple 開發，被 Safari 與 iOS WebKit 使用，兩者架構不同但目標相同。
JIT（Just-In-Time）編譯器存在的原因是讓熱門 JavaScript 程式碼在執行期編譯成機器碼，大幅提升執行速度，但也讓逆向變困難，因為執行期產生的機器碼不存在於檔案中。
V8 採用 Ignition 解譯器產生 bytecode，再由 TurboFan 優化編譯器將熱門函式編譯成機器碼，兩層設計平衡啟動速度與執行效能。
Hidden Class（隱藏類別）是 V8 用來加速物件屬性存取的機制，相同結構的物件共用同一個 Hidden Class，屬性存取可用固定偏移，避免每次查詢屬性名稱。
Inline Cache（內嵌快取）記錄之前遇過的物件類型與屬性位置，下次遇到相同類型時直接使用快取，這也是 JIT 編譯器優化的重要依據。
JavaScriptCore 使用 JSValue tagged pointer 表示 JavaScript 值，將整數、雙精度浮點數、指標與即期值壓縮在 64 位元中，逆向時需理解這個表示才能正確解析記憶體。
JSC 採用 LLInt 與 DFG/FTL JIT 編譯管線，LLInt 解譯 bytecode，DFG 與 FTL  progressively 優化熱門程式碼，機器碼位址會隨執行而變動。
WebAssembly 與 JavaScript 在瀏覽器引擎中共存，Wasm 模組有自己的線性記憶體與編譯管線，逆向跨語言邊界時需留意呼叫約定。
瀏覽器 DevTools 可查看原始碼與 bytecode，但無法直接顯示 JIT 後的機器碼，除非搭配除錯器（lldb/gdb）在執行期下斷點。
常見誤解：以為看 JavaScript 原始碼就等於看完全部邏輯，實則 JIT 優化、原型鏈與動態程式碼產生會隱藏許多執行期行為。
常見誤解：以為 JIT 編譯出的機器碼固定不變，實則同一函式在不同執行期可能被編譯成不同的機器碼，位址也不固定。
常見誤解：以為瀏覽器逆向只需要分析前端網頁，實則許多瀏覽器漏洞（如 JIT 編譯器 Bug、use-after-free）發生在引擎內部，需分析 C++ 原始碼與機器碼。
逆向瀏覽器引擎對 CTF 很重要，許多瀏覽器 Pwn 題目需要理解 JIT 優化漏洞、物件配置與記憶體 layout，才能構造 exploit。
在逆向時，d8 與 jsc 等 shell 可執行檔方便在不開瀏覽器的情況下測試 JavaScript 與檢查 bytecode，是學習引擎行為的輕量工具。
本課只講瀏覽器引擎架構與逆向思路，不教針對特定瀏覽器開發 exploit 或繞過防護，練習請使用自己編譯的 d8/jsc 測試程式或公開 CTF 題目。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害測試程式，或公開 CTF 題目，不得拿來針對商業瀏覽器開發 exploit 或繞過防護。
先確認 V8 與 JSC shell 是否可用，d8 是 V8 shell，jsc 是 JavaScriptCore shell，通常需自行編譯或安裝：

```bash
which d8 || which node
which jsc
```

使用 Node.js（V8）將 JavaScript 編譯為 bytecode 並查看，找出對應加法、屬性存取等運算的 bytecode 指令名稱：

```bash
node --print-bytecode practice.js
```

使用 d8 檢視物件在記憶體中的配置與 Hidden Class，需加入 --allow-natives-syntax 才能使用 %DebugPrint 等內建函式：

```bash
d8 --allow-natives-syntax -e '%DebugPrint({a:1, b:2})'
```

使用 d8 強制優化特定函式，觀察 JIT 編譯後的行為變化（僅供學習 JIT 原理，不適用於實際 exploit 開發）：

```bash
d8 --allow-natives-syntax -e 'function hot(){return a+b;} %OptimizeFunctionOnNextCall(hot); hot();'
```

使用 jsc 執行 JavaScript 與檢查 JavaScriptCore 行為（macOS / iOS WebKit 環境，通常內建）：

```bash
jsc practice.js
```

使用 lldb 附加到 node 或 d8 進程，在執行期觀察 JavaScript 引擎內部狀態，進階用法可在 JIT 編譯出的機器碼下斷點（需符號與除錯資訊）：

```bash
lldb -- node practice.js
(lldb) run
```

Chrome DevTools Sources 面板可設定斷點、檢視作用域與呼叫堆疊，適合分析網頁中的 JavaScript 邏輯，但看不到 JIT 後的機器碼。
objdump 可用於反組譯瀏覽器引擎本身的二進位檔（如 d8、node），但 JIT 產生的使用者 JavaScript 機器碼不存在於檔案中，需在執行期觀察：

```bash
objdump -d node | grep -A20 "<main>"
```

每一步分析後應記錄「使用的引擎是 V8 還是 JSC、看到的 bytecode 指令、物件的 Hidden Class 與偏移、崩潰或異常發生的條件」，比直接猜測更有效率。
不要針對特定商業瀏覽器開發 exploit、繞過沙盒防護或攻擊他人網站，這違反授權與法令，練習請限定在自己編譯或公開 CTF 題目。

### 3. 作業

1. 解釋 JIT 編譯器存在的主要原因，若只用解譯器不編譯機器碼，JavaScript 執行速度會有什麼差異（概念驗證題）。
2. 說明 V8 Hidden Class 的作用，以及當同一物件在執行期動態新增屬性時，Hidden Class 會發生什麼變化（概念驗證題）。
3. 說明 JavaScriptCore JSValue tagged pointer 的目的，以及它如何在 64 位元中同時表示整數、浮點數與指標（概念驗證題）。
4. 撰寫一小段 JavaScript，用 node --print-bytecode 產生 bytecode，找出對應一次加法運算的 bytecode 指令名稱並說明（實作題）。
5. 用 d8 的 %DebugPrint 檢視一個物件，記錄其 Hidden Class 與屬性偏移（實作題；無 d8 者可改用 Node.js 的 --print-bytecode 與說明對應觀察方法）。

### 4. 分級提示

提示一：JIT 會將熱門函式編譯成機器碼以提升速度，僅用解譯器則每次都要逐行解釋，執行較慢。
提示二：Hidden Class 讓 V8 用固定偏移快速存取物件屬性，動態新增屬性會建立新的 Hidden Class，導致走慢路徑。
提示三：node --print-bytecode 可顯示 V8 bytecode，d8 的 %DebugPrint 則可檢視物件在記憶體中的配置與 Hidden Class。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. JIT 將常執行的 JavaScript 編譯成機器碼，避免重複解譯，執行速度可提升數倍至數十倍；僅用解譯器則每次執行都需解析原始碼，速度明顯較慢。
2. Hidden Class 描述物件的屬性結構，相同結構物件共用同一個 Hidden Class，屬性存取可用固定偏移；動態新增屬性會改變結構，V8 需建立新 Hidden Class，後續存取會進入慢路徑。
3. JSValue 使用 tagged pointer 技術，在 64 位元值中保留幾個位元當標籤（tag），以區分是整數（Smi）、雙精度浮點數（HeapNumber）還是指標（指向物件），這樣可避免額外的裝箱開銷。
4. 加法運算在 V8 bytecode 中通常對應 `Add` 或 `NumberAdd` 等指令，具體名稱依 V8 版本而定。
5. %DebugPrint 會輸出物件的 map（Hidden Class）位址與屬性存取偏移，例如 map 指標與 in-object property offset，具體輸出依物件內容與版本而定。

</details>

### 完成前檢查清單

- 已理解 V8 與 JavaScriptCore 架構差異，並能說明 JIT 與 Hidden Class 的作用
- 已用 node --print-bytecode 或 d8 查看 JavaScript bytecode 與物件配置
- 已嘗試用 DevTools 或除錯器觀察 JavaScript 執行期行為（或理解其方法）
- 作業 1-5 題皆已完成，且未複製其他人的答案
- 未針對特定瀏覽器開發 exploit 或繞過防護，所有練習皆使用自己編譯的測試程式或公開 CTF 題目


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：瀏覽器引擎題。拆解切入：先分清 JS 層、JIT 產生的機器碼與引擎 C++ 層，題目考哪一層就只逆哪一層。
配套練習在 ctf-labs 的 `r214/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R213](lesson13.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R215](lesson15.md)
