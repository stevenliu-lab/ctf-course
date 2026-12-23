---
layout: page
title: "進階 Reverse 22：PE 格式深入"
---

### 1. 概念講解

PE（Portable Executable）是 Windows 與 UEFI 作業系統的可執行檔與 DLL 格式，定義了檔案在磁碟上的佈局與載入到記憶體後的映射方式。逆向分析者必須理解 PE，因為 Ghidra、gdb 與除錯器顯示的位址多為執行期虛擬位址（VA/RVA），而檔案在磁碟上的偏移（file offset）與之不同，不懂這層換算就無法正確對照靜態反組譯結果與動態除錯記憶體。PE 檔案由 DOS Stub、PE 簽章、COFF 檔案標頭、選擇性標頭（Optional Header）、區段表（Section Table）與各區段資料組成，選擇性標頭中的 AddressOfEntryPoint 與 ImageBase 決定程式起始執行點與載入基礎位址。

常見誤解第一：以為 PE 只有 .exe，實際上 DLL、SYS、OCX 與 UEFI 應用程式皆為 PE 格式，副檔名不同不代表結構不同，偵測應以 MZ（DOS 標頭）與 PE\0\0 簽章為準而非副檔名。常見誤解第二：以為 e_lfanew 欄位固定指向固定位置，事實上它是 DOS 標頭中指向 PE 簽章的相對偏移，隨檔案前置補丁或惡意程式插入資料而變動，直接硬編碼偏移解析會失誤。常見誤解第三：以為區段名稱（.text、.data、.rdata）具有強制語意，實際上名稱只是約定，區段屬性由 Characteristics 欄位中的代碼、資料、可讀寫執行旗標決定，出題者常將程式碼藏在 .rdata 或將資料藏在 .text 以混淆靜態分析。

跟 CTF 的關係：PE 格式題目常出現在 crackmes.one 與 picoCTF Reverse Engineering 的「PE 解析」、「IAT 重建」、「區段混淆」、「殼殼卸載」類關卡，出題者會手動修改區段屬性、刪除或偽造區段表、繞過 import 表改用動態載入（LoadLibrary/GetProcAddress）或直接將代碼加密在自定義區段中，考驗解題者手動解析 PE 與重建 import 表的能力。理解 PE 結構也能幫助辨識被加殼的可執行檔：原始入口點被重新導向、.text 區段異常大或名稱可疑、import 表僅殘留幾個 loader 相關函數，皆為殼殼特徵。本課不重教 Ghidra 與 gdb 基本操作，讀者已具備 Lesson 30-36 的除錯基礎，可直接將 VA 與 RVA 換算的心法套用到動態除錯中。

PE32 與 PE32+（PE32+ 即 64 位元 PE）的差異主要在選擇性標頭欄位大小：PE32 用 32 位元的 BaseOfAddress、ImageBase 與 AddressOfEntryPoint，PE32+ 則去掉 BaseOfAddress 並將這些欄位擴為 64 位元，Magic 欄位分別為 0x10b 與 0x20b。區段對齊（Section Alignment）與檔案對齊（File Alignment）決定區段在記憶體與磁碟上的對齊粒度，當 SectionAlignment 大於 FileAlignment 時，區段在記憶體中的大小（VirtualSize）與在磁碟上的大小（SizeOfRawData）可能不一致，這正是「檔案大小與記憶體載入大小不同」的來源，也是手動解析 PE 時最易出錯的地方。

資料目錄（Data Directory）是 PE 的索引，陣列中的每個項目對應匯出表、匯入表、資源表、例外表、安全性目錄、基礎重配表、除錯目錄、TLS 目錄、載入設定、繫結匯入、延遲載入匯入與 COM 描述符等。匯入表記錄程式依賴的 DLL 與函數，載入器執行時會將匯入地址表（IAT）填入實際函數位址，因此靜態分析時 IAT 可能仍為空或為 thunk 指標，動態除錯時才會看到真實函數位址，這是「靜態看不到函數呼叫目標」的常見原因。了解這些目錄結構有助於手動重建 import 表、找出被隱藏的 API 呼叫，以及判斷程式是否經過殼殼處理或綁定匯入（Bound Import）。

匯出表（Export Directory）則記錄 DLL 對外提供的函數，由 AddressOfFunctions、AddressOfNames 與 AddressOfNameOrdinals 三個陣列組成，函數可按名稱或序號（Ordinal）匯出，逆向時可據此確認 DLL 對外暴露的介面與對應的程式碼位址。綁定匯入（Bound Import）預先記錄各 DLL 在特定基址下的匯入函數位址，讓載入器可跳過部分鎖定步驟加速載入，但若目標系統基址不同，載入器仍需重新處理 IAT；延遲載入匯入（Delay Load Import）則將函數解析推遲到首次呼叫時才進行，靜態分析時其匯入表僅殘留延遲載入輔助函數，實際目標函數位址需在運行期觀察，這與殼殼常用的動態載入手法類似。

區段屬性（Section Characteristics）直接關聯執行期保護機制：IMAGE_SCN_MEM_EXECUTE、READ、WRITE 旗標決定區段是否可執行、可讀、可寫，現代 Windows 預設啟用 DEP/NX，不可執行的區段（如 .data、.rdata）若嘗試執行會觸發例外，這解釋了為何 shellcode 常被放在可執行區段或配合 VirtualProtect 切換權限。TLS 回調（Thread Local Storage Callbacks）在入口點之前執行，出題者偶爾將反除錯或初始化邏輯放入 TLS 回調，使單純斷點入口點的分析遺漏關鍵行為。載入器若發現程式預設 ImageBase 已被佔用，會依據基礎重配表（Base Relocation Table）對絕對位址做重定向，這也是 PE 檔案能在不同基址載入的基礎。

惡意程式與受保護軟體常濫用 PE 結構，例如新增惡意區段、修改入口點指向殼殼解密程式、利用重定向表（Base Relocation）在非預設基址載入，或透過 TLS 回調在 main 之前執行代碼。無論 CTF 題目或惡意樣本，分析原則相同：只在隔離環境（虛擬機或沙盒）中執行，不取得或傳播真實惡意樣本，所有練習皆以讀者自編譯的乾淨 C 程式為主，避免接觸不明來源的二進位檔。

具體換算舉例：假設某區段 VirtualAddress＝0x1000、VirtualSize＝0x500、PointerToRawData＝0x400、SizeOfRawData＝0x200（檔案對齊後），SectionAlignment＝0x1000、FileAlignment＝0x200。一個 RVA＝0x1200 落在該區段，換算後的檔案偏移為 0x400 + (0x1200 − 0x1000)＝0x600，但 0x600 已超過 SizeOfRawData 0x200，代表該位址位於區段在記憶體中補零的部分，檔案中並無對應資料，這正是靜態偏移與動態位址常對不上、需分情況處理的原因。COFF 檔案標頭中的 Machine 欄位（如 0x14c 代表 x86、0x8664 代表 x64）、NumberOfSections 與 Characteristics（如 0x2000 表示可執行、0x200 表示 DLL）則提供目標平台與檔案類型的首要線索，分析前宜先確認以免用錯架構反組譯。

### 2. 指令與工具

- `pefile`（Python）：純 Python PE 解析庫，可程式化讀取 DOS 標頭、PE 簽章、選擇性標頭、區段表與資料目錄，適合寫腳本自動化解析 RVA 轉檔案偏移、列出匯入/匯出函數。
- `PE-bear`：免費的 PE 檢視工具，以圖形化方式顯示區段、匯入表、匯出表、資料目錄與區段屬性，適合快速確認 PE 結構與異常區段。
- `CFF Explorer`：經典 PE 編輯與分析工具，可修改區段屬性、入口點、匯入表與資源，適合手動重建與修補 PE 檔案。
- `010 Editor`：附帶 PE 範本的十六進位編輯器，可結構化檢視 DOS 標頭、PE 標頭與區段，適合手動對照檔案偏移與結構欄位。
- `Ghidra`：反組譯與反編譯工具，自動解析 PE 區段與符號，支援 RVA 與 VA 對照，適合分析 .text 區段邏輯與匯入函數呼叫（讀者已具備基本操作，本課不重教）。
- `gdb`：Windows 平台下可用 MinGW 版 gdb 除錯 PE 程式，檢視記憶體中載入後的區段位址與 IAT 填入情況，與 Lesson 30-36 的動態除錯心法相同。
- `dumpbin` / `link.exe` / `editbin`：Microsoft Visual Studio 隨附的 PE 工具，`dumpbin /headers` 顯示 PE 標頭與區段，`dumpbin /imports` 列出匯入函數，`editbin` 可修改區段屬性與入口點。
- `objdump` / `readelf`（binutils-mingw）：MinGW 版本可解析 PE 檔案，`objdump -p` 顯示區段與匯入資訊，`readelf -h` 檢視標頭，適合命令列快速查看。
- `sigcheck`：Sysinternals 工具，檢查 PE 簽章、區段雜湊與驗證簽章是否有效，辨識被竄改的可執行檔。
- `pestudio`：靜態惡意軟體分析工具，掃描 PE 區段、匯入函數、字串與資源，標記可疑特徵，適合初步判斷是否經過殼殼處理。
- `RVA 至檔案偏移換算公式（手動）**：在區段表中找到 VirtualAddress ≤ RVA < VirtualAddress + VirtualSize（或 SizeOfRawData）的區段，則 FileOffset = PointerToRawData + (RVA - VirtualAddress)，這是靜態與動態分析對照位址的核心指令。

### 3. 作業

請自行編譯以下練習程式，並在隔離環境中嘗試分析，不提供密碼或 flag：

練習 A：PE 區段與匯入表分析。將下列 C 程式自行修改 expected 與驗證條件（避免放入真實的 flag 或密碼），再編譯成 Windows PE 可執行檔，用 Ghidra 與 dumpbin/objdump 檢視區段佈局、匯入表與入口點，最後動態除錯觀察 IAT 填入與字串比對。

```c
/* pe_verify_practice.c - PE 格式逆向練習，請自行修改 expected 與驗證條件
 * 避免放入真實的 flag 或密碼，僅供本地學習分析
 */

#include <stdio.h>
#include <string.h>

#define EXPECTED "practice-key"

static int verify(const char *input) {
    if (input == NULL) {
        return 0;
    }
    return strcmp(input, EXPECTED) == 0;
}

int main(void) {
    char buf[64];
    printf("Enter key: ");
    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        return 1;
    }
    /* 去除換行 */
    buf[strcspn(buf, "\n")] = 0;
    if (verify(buf)) {
        printf("Accepted.\n");
        return 0;
    }
    printf("Rejected.\n");
    return 1;
}
```

編譯命令範例（讀者依環境自行調整，需 MinGW 或 MSVC）：`gcc -o pe_verify_practice.exe pe_verify_practice.c`。

分析建議：
1. 用 `dumpbin /headers pe_verify_practice.exe`（或 MinGW `objdump -h` / `readelf -S`）檢視 DOS 標頭、PE 簽章、選擇性標頭 Magic（PE32 vs PE32+）、AddressOfEntryPoint、ImageBase 與各區段。
2. 用 `dumpbin /imports`（或 `objdump -p`）列出匯入表，確認依賴的 DLL 與函數（如 printf、strcmp、puts）。
3. 以 Ghidra 反組譯 .text 區段，找到 verify 與 main，觀察字串比對與條件分支跳轉。
4. 動態除錯：用 gdb 附加到執行中進程，檢查載入後 IAT 是否被填入實際函數位址，對照靜態分析結果；也可用 RVA 至檔案偏移公式換算進入點在檔案中的位置。

對應題型：crackmes.one 上標註「PE」、「keygenme」、「IAT」、「section」的逆向關卡，以及 picoCTF Reverse Engineering 中的 Windows PE 二進位題目。這類題目常修改區段屬性、刪除匯入表改用動態載入、或將驗證邏輯加密在自定義區段中，單純 `strings` 或 `objdump` 往往抓不到完整邏輯。題目不給定密碼，請以 PE 區段分析、匯入表重建與動態除錯觀察字串比對作為切入點。

### 4. 分級提示

提示一方向：先用 `dumpbin /headers` 或 `objdump -h` 確認 PE 標頭與區段佈局，找到 .text 與 .rdata 區段的位址範圍，再以 Ghidra 反組譯驗證函數，觀察字串比對與條件分支；若匯入表稀少，懷疑使用動態載入（LoadLibrary/GetProcAddress）。

提示二關鍵指令：用 `dumpbin /imports pe_verify_practice.exe`（或 MinGW `objdump -p`）列出匯入函數與 DLL，用 `gdb` 附加到執行中進程檢查 IAT 被填入的實際位址，以 Ghidra 對照 RVA 與檔案偏移的換算。

<details>
<summary>參考作答（摺疊，不含任何挑戰密碼或 flag 答案）</summary>
1. 以 `dumpbin /headers` 或 Ghidra 檢視 DOS 標頭 MZ 與 PE 簽章，確認選擇性標頭 Magic 為 PE32（0x10b）或 PE32+（0x20b）。
2. 記錄 AddressOfEntryPoint 與 ImageBase，以 RVA 至檔案偏移公式換算進入點在檔案中的位置。
3. 用 `dumpbin /imports` 或 `objdump -p` 列出匯入表，確認依賴的 DLL 與字串比對相關函數（如 strcmp）。
4. 在 Ghidra 中反組譯 .text 區段，找到 verify 與 main，觀察字串比對指令與條件跳轉（je/jne）。
5. 若匯入表僅殘留 loader 相關函數，搜尋 LoadLibrary 與 GetProcAddress 呼叫，推斷動態載入的函數名稱。
6. 用 gdb 附加執行中進程，檢查 IAT 陣列在載入後是否被填入模組基址加上的實際函數位址，與靜態分析結果對照。
7. 整個過程請在虛擬機或隔離環境中進行，不接觸不明來源的真實惡意樣本，不將自編譯練習檔案上傳至公開雲端。
</details>

### 5. 完成勾選

- [ ] 進階 Reverse 22 PE 格式深入 已完成

---
[← 上一課：進階 Reverse 21 PyInstaller 解包還原](lesson21.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 23 Windows API 常用面 →](lesson23.html)
