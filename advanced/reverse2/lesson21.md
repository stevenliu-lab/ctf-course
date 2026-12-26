---
layout: page
title: "R221：連網驗證實戰拆解：PyInstaller 解包、bytecode patch 與 CArchive 重封裝"
---

### 1. 概念講解

PyInstaller 可將 Python 程式與 Python 解譯器一起封裝成單一可執行檔，讓沒安裝 Python 的環境也能直接執行，這就是 onefile 模式。
onefile 執行檔內部包含 bootloader、CArchive 與 PYZ 等區塊，bootloader 負責在執行時解壓縮並載入 Python 解譯器與腳本，CArchive 儲存所有打包的模組與資源，PYZ 則是加密的 Python 模組集合。
entry script 是使用者原始程式的進入點，會被編譯成 .pyc bytecode 後放入 CArchive，執行時由 bootloader 從 CArchive 讀出並載入 Python 解譯器執行。
. pyc 檔案包含 magic number、時間戳記與程式碼物件，dis 模組可將 bytecode 反組譯成人類可讀的指令序列，方便檢視驗證邏輯、條件分支與函式呼叫。
許多程式會在 entry script 中加入驗證函數，例如 is_safe 檢查環境是否安全、is_single 檢查是否只允許單一執行個體，這類檢查的概念是防止程式在不正確環境或多開時執行，但若沒有授權不得用於繞過他人軟體保護。
自毀與防多開檢查的常見做法包括檢查執行中程序數目、建立鎖定檔案、偵測除錯器或虛擬機環境，這些屬於防護原則介紹，不教如何實際繞過商業授權。
解包工具如 pyinstxtractor 可自動拆開 PyInstaller 執行檔，取出 CArchive 與 PYZ 內容，進一步手動解析 CArchive 的 TOC（表格內容）即可找到每個模組的偏移與長度。
把修改後的 entry script 重新編譯成 .pyc 後，必須塞回 CArchive 並重算 TOC 中對應項目的偏移與長度，否則 bootloader 無法正確讀取，程式會無法執行。
重封裝後需在隔離環境執行驗證，確認程式仍可正常啟動，但不得連接真實驗證伺服器進行測試，以免造成未授權的網路請求。
只分析自己有權分析的程式，並在隔離環境中進行，是逆向分析的基本倫理與安全原則。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害 Python 練習程式，不得針對商業軟體、他人系統或未授權程式進行拆解與重封裝。

先編寫一個簡單的無害 Python 練習腳本 entry.py，包含驗證函數概念與輸出訊息：

```python
def is_safe():
    return True

def is_single():
    return True

def main():
    if not is_safe():
        print "環境不安全"
        return
    if not is_single():
        print "已有執行個體"
        return
    print "驗證通過"

if __name__ == "__main__":
    main()
```

用 PyInstaller 將 entry.py 封裝成 onefile 執行檔，僅限自己編譯的練習檔：

```bash
pyinstaller --onefile entry.py
```

執行後會產生 dist/entry 執行檔，這是可用於練習解包與重封裝的無害樣本。

用 pyinstxtractor 解包 PyInstaller 執行檔，取出 CArchive 與 PYZ 內容：

```bash
python pyinstxtractor.py dist/entry
```

解包後會產生 extracted/ 目錄，其中包含 CArchive 內容與 PYZ 模組，可進一步檢視每個模組的名稱與大小。

用 Python 手動解析 CArchive 的 TOC，找出 entry script 對應的偏移與長度，TOC 紀錄每個模組的名稱、壓縮與未壓縮大位、資料偏移：

```python
import struct

with open("extracted/CArchive", "rb") as f:
    data = f.read()
magic = data[:8]
print "CArchive magic:", magic.encode("hex")
# TOC 解析需依 PyInstaller 版本調整欄位，此處僅展示讀取偏移
```

用 dis 模組反組譯 .pyc bytecode，檢視 is_safe 與 is_single 函數的指令序列與回傳值：

```python
import dis
import marshal

with open("extracted/pyz_entry.pyc", "rb") as f:
    f.read(16)  # 跳過 .pyc 標頭
    code = marshal.load(f)

dis.dis(code)
```

dis 輸出會顯示每條 bytecode 指令，例如 LOAD_CONST、RETURN_VALUE，可從中判斷 is_safe 是否始終回傳 True，以及驗證分支的跳轉位置。

用 Python 修改 entry script 後重新編譯成 .pyc，再寫回 CArchive 並重算 TOC 中對應項目的偏移與長度：

```python
import marshal

new_code = compile("def is_safe():\n    return True\n", "<entry>", "exec")
with open("extracted/pyz_entry.pyc", "wb") as f:
    f.write(b"\x00\x00\x00\x00")  # magic number 需依 Python 版本調整
    f.write(b"\x00\x00\x00\x00")  # 時間戳記
    f.write(marshal.dumps(new_code))
```

重算 TOC 後將修改的 CArchive 寫回，再用 PyInstaller bootloader 重新組裝成可執行檔，或直接替換原執行檔中的 CArchive 區塊。

在隔離環境執行重封裝後的執行檔，確認程式可正常啟動與輸出預期訊息，但不連接任何真實驗證伺服器：

```bash
./dist_entry_modified
```

每一步應記錄「原始 TOC 偏移與長度、修改後的 .pyc 大小、重算後的 TOC 偏移與長度、執行結果」，確保重封裝後程式仍可正常運作。

### 3. 作業

1. 說明 PyInstaller onefile 執行檔中 bootloader、CArchive 與 PYZ 各自的角色（概念驗證題）。
2. 說明 .pyc bytecode 的組成，以及 dis 模組如何協助檢視驗證函數邏輯（概念驗證題）。
3. 說明 is_safe/is_single 類檢查函數的概念目的，以及自毀與防多開檢查常見做法（概念驗證題）。
4. 編寫無害 Python 練習腳本並用 PyInstaller 封裝成 onefile，再用 pyinstxtractor 解包，列出取出的 CArchive 與 PYZ 內容（實作題；僅限自己編譯的無害練習程式）。
5. 用 dis 反組譯取出的 entry .pyc，找出 is_safe 與 is_single 函數的指令序列，並說明各自回傳值的判斷方式（實作題；僅限自己編譯的無害練習程式）。

### 4. 分級提示

提示一：bootloader 負責啟動與解壓縮，CArchive 儲存打包模組與資源，PYZ 是加密的 Python 模組集合，entry script 則是程式進入點。

提示二：.pyc 檔案跳過標頭後可用 marshal 讀出程式碼物件，dis.dis 會將 bytecode 轉成可讀指令，從 LOAD_CONST 與 RETURN_VALUE 可判斷函數回傳值。

提示三：修改 entry script 後重新編譯成 .pyc，寫回 CArchive 時必須重算該模組在 TOC 中的偏移與長度，否則 bootloader 會讀取錯誤資料導致程式崩潰。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. bootloader 在執行時解壓縮並載入 Python 解譯器與腳本，CArchive 儲存所有打包的模組、資源與 entry script，PYZ 則是加密後的 Python 模組集合，三者共同構成 onefile 執行檔。
2. .pyc 包含 magic number、時間戳記與程式碼物件，dis 模組可將程式碼物件中的 bytecode 反組譯成指令序列，從中檢視驗證分支、條件跳轉與函數回傳值。
3. is_safe 檢查執行環境是否符合預期，is_single 檢查是否只允許單一執行個體，自毀與防多開檢查常見做法包括檢查執行中程序數目、建立鎖定檔案、偵測除錯器或虛擬機環境，這些屬於防護原則介紹。
4. 編寫 entry.py 後執行 pyinstaller --onefile entry.py 產生 dist/entry，再用 python pyinstxtractor.py dist/entry 解包，extracted/ 目錄中會出現 CArchive 與 PYZ 內容。
5. 用 marshal 讀出 .pyc 程式碼物件後執行 dis.dis，輸出會顯示 is_safe 與 is_single 的每條指令，例如 LOAD_CONST True 後接 RETURN_VALUE 表示函數回傳 True，可據此判斷驗證分支邏輯。

</details>

### 完成前檢查清單

- 已說明 bootloader、CArchive 與 PYZ 各自角色
- 已說明 .pyc 組成與 dis 協助檢視驗證邏輯的方式
- 已說明 is_safe/is_single 檢查概念與自毀防多開常見做法
- 已用 PyInstaller 封裝自己編譯的無害練習腳本，並用 pyinstxtractor 解包列出內容
- 已用 dis 反組譯 entry .pyc，找出 is_safe 與 is_single 指令序列並說明回傳值判斷
- 所有練習僅限自己有權分析的無害程式，在隔離環境執行，未連接真實驗證伺服器


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：PyInstaller 連網驗證題。拆解切入：解包找 entry 與驗證邏輯，分清本地檢查與伺服器回應，只分析自己有權的程式。
配套練習在 ctf-labs 的 `r221/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R220](lesson20.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一套：專家 Reverse →](../reverse-r3.html)
