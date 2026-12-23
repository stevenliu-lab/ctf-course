---
layout: page
title: "進階 Reverse 21：PyInstaller 解包還原"
---

### 1. 概念講解

PyInstaller 是將 Python 應用程式打包成獨立可執行檔的工具，讓沒有安裝 Python 環境的主機也能直接執行。它的核心不是將 Python 原始碼轉成原生機器碼，而是將 Python 直譯器（bootloader）、所有相依的套件與腳本的編譯後位元組碼（.pyc / marshal 物件）一起封進一個歸檔區段，執行時由 bootloader 先解出歸檔、再在記憶體中載入 Python 直譯器執行。因此 PyInstaller 產出的二進位檔在靜態層面更接近「自解壓縮殼殼」而非傳統原生二進位，直接用 Ghidra 反組譯機器碼通常只能看到 bootloader 邏輯，找不到真正的業務邏輯。

常見誤解第一：「PyInstaller 可執行檔已編譯成機器碼，無法還原原始碼」。事實上 Python 程式碼先編譯成 .pyc 位元組碼，再經 marshal 序列化與 zlib 壓縮後儲存在 PYZ 歸檔中，解包後可再拿 decompyle3、pycdc 或 uncompyle6 等反編譯器嘗試還原成 Python 原始碼，還原品質遠高於對機器碼做 CFG 分析。常見誤解第二：「所有 PyInstaller 檔案都能用同一套工具解包」。PyInstaller 會隨版本更動歸檔結構（PYI/PYZ 與 CArchive 格式），且 bootloader 會依 Python 版本與平台（Windows PE、Linux ELF、macOS Mach-O）產生差異，解包工具必須與目標產出時的 PyInstaller 版本相匹配，否則會出現魔術值不符或歸檔解析失敗。常見誤解第三：「解包後就能直接讀出 flag」。許多 CTF 題目會將關鍵字串經 Base64、XOR 或自製編碼處理，或將驗證邏輯拆散到多個模組，解包只是第一步，仍需搭配動態除錯觀察運行時期的字串比對與分支判斷。

跟 CTF 的關係：PyInstaller 打包的 Python 程式常出現在 crackmes.one 與 picoCTF Reverse Engineering 的「Python 二進位」類題目，出題者刻意將驗證密碼或 flag 比對邏輯寫在 Python 腳本中再打包，誤導解題者以傳統原生二進位思路分析。正確做法是先偵測為 PyInstaller 殼殼，再用 pyinstxtractor-ng 或 pyi-archive_viewer 解出 PYZ/PYI 歸檔，提取其中的 .pyc 位元組碼，最後用 Python 反編譯器還原邏輯，或在 CPython 直譯器層級下斷點觀察變數。本課不重教 Ghidra 與 gdb 基本操作，讀者已具備 Lesson 30-36 的除錯基礎；CPython 的 frame、code object 與 f_locals 觀察可直接套用相同的動態分析心法。

PyInstaller 歸檔內部結構通常包含 CArchive（PyInstaller 歸檔頭）、PYI（Python Import 歸檔，儲存模組目錄與類型資訊）與 PYZ（已壓縮的位元組碼歸檔，依序儲存各模組的 marshal 序列化 code object）。bootloader 負責解壓縮 PYZ、建立記憶體中的檔案系統（PyInstaller 虛擬檔案系統），再從記憶體載入主腳本的 code object 執行。理解這層結構有助於判斷哪個 .pyc 對應主驗證邏輯，而不是盲目反編譯每一個模組。

打包模式也會影響解包難度：`--onefile` 將所有內容壓進單一可執行檔，執行時解壓縮到臨時目錄（`_MEIxxxx`）後再載入；`--onedir` 則直接輸出資料夾與多個 .pyc，靜態分析較為直接。讀者應先判斷目標是單檔還是目錄模式，再決定使用 pyinstxtractor-ng 解包整體歸檔，或直接檢視輸出資料夾中的 .pyc。

動態分析層面，PyInstaller 程式啟動時會先執行 bootloader 解包與載入 Python 直譯器，真正的業務邏輯在 CPython 直譯器內部執行。在 gdb 中附加到進程後，可檢查 PyThreadState、PyFrameObject 與 PyCodeObject，追蹤 f_code.co_consts 與 f_locals 中的字串物件，觀察驗證函數如何比對使用者輸入。這與 Lesson 30-36 的原生二進位動態除錯心法相同，只是操作對象從機器碼指標轉成 CPython 物件結構。

偵測目標是否為 PyInstaller 打包，可用 `strings` 搜尋 `MEI`、`PYZ-00.pyz`、`pyiboot` 等標誌，或用 `binwalk` 找出內嵌的壓縮歸檔區段。單檔模式執行時會將內容解壓到系統臨時目錄下的 `_MEIxxxx` 資料夾，這些臨時檔案有時殘留於磁碟，可直接提取 .pyc 做靜態分析，無需反編譯機器碼。

惡意程式分析也常遇到 PyInstaller 打包的惡意腳本，攻擊者用它隱藏 C2 通訊與下載器邏輯，使傳統靜態掃描難以直接看到 Python 原始碼。無論 CTF 題目或惡意樣本，分析原則相同：只在隔離環境（虛擬機或沙盒）中執行，不取得或傳播真實惡意樣本，所有練習皆以讀者自編譯的乾淨 Python 程式為主。

總結來說，PyInstaller 逆向的關鍵在於先拆開殼殼取得 .pyc，再依版本選擇正確的反編譯器；若反編譯受阻，則退回 CPython 層級的動態除錯觀察 code object 與區域變數，這比直接對 bootloader 做機器碼反組譯更直接且有效。

### 2. 指令與工具

- `pyinstxtractor-ng`：PyInstaller 歸檔解包工具，解析 CArchive 結構並提取 PYZ、PYI 與內嵌的 .pyc 位元組碼，適用於多種 PyInstaller 版本。
- `pyi-archive_viewer`：PyInstaller 官方隨附的歸檔檢視工具，可列出歸檔內容並將 .pyc 導出為獨立檔案，適合快速確認打包內容。
- `uncompyle6`：Python 位元組碼反編譯器，支援 Python 2.7 與 3.x 較舊版本，將 .pyc 還原成 Python 原始碼。
- `decompyle3`：Python 3 位元組碼反編譯器，針對 CPython 3.x 的 code object 結構進行還原，適合較新版本的 PyInstaller 打包檔。
- `pycdc`：C++ 實作的 Python 位元組碼反編譯器，對部分版本的 .pyc 還原品質較高，可作為 uncompyle6 / decompyle3 的補充。
- `gdb` / `pwndbg`：附加到 PyInstaller 執行中的 CPython 進程，觀察 PyFrameObject 與 PyCodeObject，在動態載入模組後檢視 f_locals 與呼叫堆疊。
- `strings` 與 `binwalk`：偵測可執行檔中是否殘留 PyInstaller 相關標誌（如 `MEI`、`PYZ-00.pyz`）與壓縮區段，初步判斷打包工具與版本。
- `pyinstxtractor`（舊版）：早期 PyInstaller 歸檔解包腳本，對較舊 PyInstaller 版本仍有參考價值，但新版歸檔建議優先使用 pyinstxtractor-ng。
- `python` + `marshal` / `dis`：標準庫工具，可反序列化 .pyc 中的 code object，並用 `dis.dis()` 反組譯位元組碼指令，適合反編譯器無法處理的版本作為輔助分析。

### 3. 作業

請自行編譯以下練習程式，並在隔離環境中嘗試分析，不提供密碼或 flag：

練習 A：PyInstaller 單檔打包驗證。將下列 Python 腳本自行修改 expected 與驗證條件（避免放入真實的 flag 或密碼），再用 PyInstaller 打包成單一可執行檔，用 pyinstxtractor-ng 解包並提取 .pyc，最後用反編譯器檢視驗證邏輯，或在 CPython 層級下斷點觀察字串比對。

```python
# verify_practice.py - PyInstaller 逆向練習，請自行修改 expected 與驗證條件
# 避免放入真實的 flag 或密碼

expected = "practice-key"


def verify(input_text):
    if input_text is None:
        return False
    return input_text == expected


def main():
    user_input = input("Enter key: ")
    if verify(user_input):
        print("Accepted.")
    else:
        print("Rejected.")


if __name__ == "__main__":
    main()
```

打包命令範例（讀者依環境自行調整）：`pyinstaller --onefile verify_practice.py`。

解包命令範例：`python pyinstxtractor-ng.py verify_practice`，再於產出的資料夾中找到 `PYZ-00.pyz` 內嵌的 `.pyc` 檔案，用 `uncompyle6`、`decompyle3` 或 `pycdc` 反編譯。

對應題型：crackmes.one 上標註「Python」、「PyInstaller」或「bytecode」的逆向關卡，以及 picoCTF Reverse Engineering 中出現 Python 二進位可執行檔的題目。這類題目常將驗證邏輯拆成多個函數，或將關鍵字串經 Base64、XOR 與字串拼接後再比對，單純 `strings` 往往抓不到完整密碼。題目不給定密碼，請以歸檔解包提取 .pyc，再配合反編譯器或動態除錯觀察字串比對作為切入點。

### 4. 分級提示

提示一方向：先用 `strings` 或 `binwalk` 確認二進位檔殘留 PyInstaller 標誌，再用 `pyinstxtractor-ng` 解包 CArchive，從 PYZ/PYI 歸檔中提取對應主腳本的 .pyc 位元組碼，若反編譯器無法直接還原，改在 CPython 執行時期觀察 code object 與 f_locals。

提示二關鍵指令：用 `pyinstxtractor-ng.py <binary>` 解包並導出 .pyc，搭配 `uncompyle6 <file>.pyc` 或 `decompyle3 <file>.pyc` 反編譯；動態分析則用 `gdb` 附加到執行中進程，檢視 PyFrameObject 與 PyCodeObject。若需位元組碼層級分析，可用 Python 標準庫 `dis` 模組反組譯 code object。

<details>
<summary>參考作答（摺疊，不含任何挑戰密碼或 flag 答案）</summary>
1. 用 `strings verify_practice` 確認是否殘留 PyInstaller 標誌與歸檔名稱。
2. 用 `pyinstxtractor-ng.py verify_practice` 解包，列出產出資料夾中的 PYZ 與 PYI 檔案。
3. 從歸檔中提取主腳本對應的 .pyc 檔案，確認其魔術值與 Python 版本是否匹配。
4. 用 `uncompyle6`、`decompyle3` 或 `pycdc` 反編譯 .pyc，閱讀驗證函數與預期字串比對邏輯。
5. 若反編譯失敗或邏輯被拆散，用 `gdb` 附加到執行中進程，在輸入讀取後檢視 CPython frame 的區域變數與字串物件。
6. 若需更細緻的控制流分析，用 `dis.dis()` 反組譯 .pyc 中的 code object，逐條檢視比對與分支跳轉指令。
7. 整個過程請在虛擬機或隔離環境中進行，不接觸不明來源的真實惡意樣本。
8. 解包所得的 .pyc 僅供本地學習分析，不得上傳至公開雲端服務或分享給第三方。
9. 若目標為多檔模式（onedir）而非單檔（onefile），解包後會直接得到完整的套件目錄與 .pyc，分析步驟相同。
</details>

### 5. 完成勾選

- [ ] 進階 Reverse 21 PyInstaller 解包還原 已完成

---
[← 上一課：進階 Reverse 20 .NET 與 Java 逆向](lesson20.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 22 PE 格式深入 →](lesson22.html)
