---
layout: page
title: "R310：寫自己的分析工具（plugin / 框架）"
---

### 1. 概念講解

逆向工程的進階階段不該停留在「用現成工具看組合語言」，而應該進入「建構屬於自己的分析管線」。現有的反編譯器與除錯器非常強大，但它們是為通用情境設計，無法預知每一個研究目標的特殊結構。當你面對大量相似樣本、自訂封裝殼、非標準指令集，或需要將多個工具的輸出串接時，手動操作會成為瓶頸，也容易遺漏細節。寫自己的分析工具，本質上是把重複的人工判斷編碼成可執行的邏輯，讓機器處理機器擅長的資料蒐集與模式比對，讓人類專注於需要創意與判斷的決策。

撰寫分析工具的核心動機在於可重複性與可擴充性。一個寫好的 script 或 plugin 可以對同類目標反覆套用，確保每次分析使用相同的規則，避免因人為疏忽而漏掉某個函式或某段資料區塊。此外，工具本身也是研究產出的一部分：當你把分析邏輯以程式碼形式固定下來，他人就能檢視、驗證並延伸你的方法，而不只是相信「我手動看過的結論」。這在安全研究中尤其重要，因為發現必須能被重現才具有說服力。

從架構上看，自製分析工具通常分為三層。第一層是資料擷取層，負責從目標檔案或記憶體中讀出需要的區塊，例如區段表、匯入表、字串引用，或經過反組譯後的中間表示。第二層是分析邏輯層，擷取到的資料經過過濾、解碼、模式比對或符號執行，產出偵測結果。第三層是輸出與整合層，將結果以人類可讀的報告、JSON、或可直接匯入既有工具的格式呈現。將這三層鬆散耦合，才能讓工具在不同目標間複用，而不需要每次都從頭重寫。

plugin 與獨立框架的選擇取決於整合深度。若你希望分析結果直接顯示在 Ghidra、IDA Pro 或 Binary Ninja 的介面中，並能夠呼叫這些工具已有的反編譯器與交叉參考資訊，撰寫 plugin 是合適的做法；plugin 能存取主機應用程式的 API，免去重新實作反組譯與除錯介面的成本。若你需要跨工具管線、批次處理數千個樣本，或希望分析邏輯不綁定於單一商業軟體，則建議以 Python 等語言建立獨立框架，搭配 r2pipe、angr、capstone、unicorn 等函式庫，再將結果匯出。獨立框架的優點是可移植、易於版本控管與自動化測試，缺點是要自行處理二進制格式解析與記憶體映射。

撰寫分析工具時必須嚴格遵守「自有權研究」原則。你只能對自己擁有、或已取得明確書面授權的目標進行動態除錯、記憶體傾印與程式碼插桩。不可將工具用於未授權的第三方軟體，也不可將分析工具改作成用於規避授權驗證、破解或攻擊他人系統的惡意軟體。工具本身是中性的，使用者的意圖與授權範圍才決定行為是否合法。在開發過程中，應將分析目標隔離於沙箱或虛擬機中，防止未知樣本在執行動態分析時意外感染主機或外連網路。

最後，工具開發本身也是一種逆向工程的練習。為了寫出正確的解析器，你必須深入理解目標的檔案格式、呼叫慣例與作業系統行為；這種「為了分析而寫分析工具」的過程，會迫使你補足對低階系統的認知缺口。完成這一課後，你應該能夠設計並實作一個能自動化部分逆向工作流程的 script 或 plugin，並清楚知道何時該使用既有工具、何時該自行擴充。

### 2. 指令與工具

- Python：撰寫分析 script 與獨立框架的主要語言，生態系豐富。
- Ghidra Scripting / IDA Python / Binary Ninja API：在既有反編譯器中撰寫 plugin，存取反編譯結果與交叉參考。
- r2pipe：以 Python 控制 radare2，適合批次自動化分析與非互動式操作。
- angr：符號執行與程式分析框架，可自動尋找可達路徑與解決約束。
- capstone / keystone / unicorn：反組譯、組譯與 CPU 模擬，用於自訂指令處理與程式碼插桩。
- pwntools：CTF 與二進制分析常用工具集，包含程序啟動、記憶體讀寫與協助開發。
- jq：處理工具輸出的 JSON 結果，方便串接不同分析步驟。
- Docker / 虛擬機：隔離未知樣本，進行安全的動態分析。

### 3. 作業

1. 撰寫一個 Python script，掃描指定目錄下所有 PE 檔案的匯入表，列出使用「可疑 API」（例如 VirtualAlloc、WriteProcessMemory、SetWindowsHookEx）的檔案與對應匯入函式。
2. 以 Ghidra Script 或 IDA Python 撰寫 plugin，自動標記所有直接呼叫系統呼叫入口的函式，並在函式名稱前加註 `sys_` 前綴。
3. 使用 r2pipe 建立簡易批次分析器，對輸入的 ELF 檔案輸出區段名稱、區段權限與入口點位址，結果以 JSON 格式印出。
4. 以 capstone 反組譯一段 shellcode bytes，並用 unicorn 在模擬環境中執行前五條指令，記錄執行後的暫存器狀態。
5. 設計一個可擴充的分析框架骨架，包含「擷取層」、「分析層」與「輸出層」三個類別，並實作一個分析模組（例如偵測加密常數），展示如何將新模組插入框架而不修改既有程式碼。

### 4. 分級提示

<details>
<summary>提示一：從現有庫開始，不要從零解析檔案格式</summary>
不要親手去解析 PE/ELF 的二進制結構，先使用 pefile、pyelftools 或反編譯器的 API 取得已解析的資料結構，將精力放在分析邏輯上。
</details>

<details>
<summary>提示二：將分析流程切成可獨立測試的模組</summary>
把「讀檔」、「偵測」、「輸出」分成不同函式或類別，每個模組可單獨輸入輸出測試，方便日後更換目標格式或加入新偵測規則。
</details>

<details>
<summary>提示三：動態分析務必在隔離環境中進行</summary>
所有涉及執行未知樣本的操作（unicorn 模擬除外）應限制於虛擬機或容器內，並切斷外部網路，避免樣本意外外連或感染開發主機。
</details>

<details>
<summary>參考作答（範例）：作業一的匯入表掃描器</summary>
```python
import pefile
import os

SUSPICIOUS = {
    "VirtualAlloc", "VirtualProtect", "WriteProcessMemory",
    "CreateRemoteThread", "SetWindowsHookEx", "GetProcAddress",
    "LoadLibraryA", "WinExec", "ShellExecuteA"
}

def scan_directory(root):
    results = []
    for dirpath, _, files in os.walk(root):
        for name in files:
            path = os.path.join(dirpath, name)
            try:
                pe = pefile.PE(path)
            except pefile.PEFormatError:
                continue
            imports = []
            if hasattr(pe, "DIRECTORY_ENTRY_IMPORT"):
                for entry in pe.DIRECTORY_ENTRY_IMPORT:
                    for imp in entry.imports:
                        if imp.name and imp.name.decode() in SUSPICIOUS:
                            imports.append((entry.dll.decode(), imp.name.decode()))
            if imports:
                results.append({"file": path, "imports": imports})
    return results

if __name__ == "__main__":
    import json
    print(json.dumps(scan_directory("targets"), indent=2, ensure_ascii=False))
```
</details>

完成前檢查清單

- 能說明為何需要自製分析工具，以及可重複性與可擴充性的重要性
- 說明 plugin 與獨立框架的適用情境與差異
- 撰寫至少一個可自動化部分逆向工作流程的 script 或 plugin
- 所有分析僅針對自有權或已授權目標，並使用隔離環境執行動態分析
- 工具輸出格式固定，可重複執行並得到相同結果

[上一課：R309](lesson09.html) | [回專家目錄](../reverse-r3.html) | [下一課：R311：負責任揭露與寫研究報告](lesson11.html)
