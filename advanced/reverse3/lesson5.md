---
layout: page
title: "R305：作業系統 kernel 漏洞研究"
---

### 1. 概念講解

作業系統 kernel 是系統中最特權的軟體層，直接管理記憶體、處理器、裝置與行程，所有應用程式都透過系統呼叫請求 kernel 代為操作硬體。

kernel 運行在最高特權等級（例如 x86 的 Ring 0），一旦發生記憶體損壞，攻擊面會擴及整個系統，因此 kernel 漏洞研究的重點在於理解特權代碼與使用者空間的邊界。

常見的 kernel 漏洞類型包括整數溢位導致的緩衝區溢出、Use-After-Free 在物件參考計數失誤時發生、以及 null 指標解引用在未檢查傳回值時觸發。

以太（TOCTOU）競爭條件在 kernel 中尤其危險，因為檢查與使用之間若被搶占，使用者空間可變更資料，導致 kernel 以過期的判斷執行操作。

記憶體保護機制如 KASLR（內核位置配置隨機化）、SMEP（監督模式執行保護）與 SMAP（監督模式存取保護），旨在降低 kernel 漏洞被利用的難度，但並非絕對安全。

研究 kernel 漏洞的目的在於了解特權代碼如何驗證使用者輸入，並學習在受控環境中重現與分析系統當機與記憶體損壞。

所有實驗必須在虛擬機或隔離實機中進行，使用除錯用 kernel 與 QEMU/KVM、GDB 遠端除錯，絕不針對生產環境或他人系統進行攻擊。

### 2. 指令與工具

取得 kernel 原始碼：使用 `git clone` 下載 Linux kernel 主線或對應發行版原始碼，並設定除錯建置選項。

編譯除錯 kernel：`make menuconfig` 啟用 `CONFIG_DEBUG_INFO`、`CONFIG_KASAN`、`CONFIG_KGDB`、`CONFIG_FRAME_POINTER`，再以 `make -j$(nproc)` 編譯。

啟動虛擬機：使用 QEMU 與 KVM 啟動除錯 kernel，搭配 `-s -S` 開啟 GDB 遠端除錯埠並暫停等待連線。

連線除錯：`gdb vmlinux` 並執行 `target remote :1234`，可在 kernel 崩潰時檢查暫存器、呼叫堆疊與原始碼行號。

核心檔分析：kernel 當機時產生 `vmcore`，使用 `crash` 工具配合 `vmlinux` 與除錯符號分析當機原因。

記憶體檢查：開啟 KASAN（KernelAddressSanitizer）自動偵測越界存取與 Use-After-Free，並在 `dmesg` 中查看錯誤報告。

系統呼叫追蹤：使用 `strace` 與 `ltrace` 觀察應用程式與 kernel 的互動，並搭配 `ftrace` 追蹤 kernel 內部函式呼叫。

裝置模糊測試：使用 `syzkaller` 在虛擬機中自動產生系統呼叫序列，發掘 kernel 驅動與核心邏輯的潛在問題。

### 3. 作業（3-5題）

1. 撰寫一個透過系統呼叫將不正確長度傳入 kernel 的小程式，搭配 KASAN 觀察越界存取報告，並說明輸入驗證的重要性。
2. 在 QEMU 中啟動除錯 kernel，以 GDB 遠端連線並捕捉一次 kernel panic，分析 `vmcore` 與呼叫堆疊找出崩潰函式。
3. 撰寫觸發 Use-After-Free 的核心物件操作腳本，觀察 KASAN 如何在釋放後存取時偵測錯誤，並解釋參考計數失誤的機制。
4. 使用 `ftrace` 追蹤一個特定系統呼叫的進入與退出，記錄參數變化，並說明 TOCTOU 競爭條件可能發生的時機。
5. 撰寫一份研究報告，記錄在隔離虛擬機中重現 kernel 漏洞的完整過程，包括建置參數、觸發方式、除錯紀錄與緩解建議。

### 4. 分級提示

提示一：關注系統呼叫將使用者緩衝區複製進 kernel 時，長度與指標是否經過完整驗證。

提示二：開啟 KASAN 後，越界與使用後釋放會在 `dmesg` 留下詳細錯誤訊息與堆疊，可直接定位錯誤程式碼行。

提示三：使用 QEMU `-s -S` 與 GDB 遠端除錯，在 kernel panic 時檢查 `rip` 與呼叫堆疊，再搭配 `crash` 分析 `vmcore`。

<details>
<summary>參考作答（摺疊）</summary>

作業 1：建立一個呼叫 `write` 或自訂 ioctl，傳入超過實際緩衝區大小的長度，開啟 KASAN 後會在 `dmesg` 看到 ` slab-out-of-bounds` 或 `kasan: out-of-bounds` 報告，說明 kernel 必須驗證所有使用者傳入的長度與指標。

作業 2：使用 QEMU 啟動除錯 kernel，GDB 執行 `target remote :1234`，kernel panic 時會中斷進入 GDB，可用 `bt` 查看呼叫堆疊，並用 `crash` 分析 `vmcore` 找出觸發 panic 的函式與行號。

作業 3：釋放一個核心物件後再透過系統呼叫存取其成員，KASAN 會偵測到 `use-after-free` 並列出配置與釋放的堆疊，說明參考計數未正確遞增/遞減導致物件提前釋放。

作業 4：使用 `ftrace` 的 `function_graph` 追蹤 `sys_open` 等系統呼叫，觀察檢查與使用之間是否有可被搶占的區間，TOCTOU 發生於檢查後、使用前資料被使用者空間變更。

作業 5：報告應包含 QEMU 啟動命令、kernel 建置選項、觸發腳本或程式碼、KASAN/GDB 輸出、根本原因分析與緩解建議，所有步驟在隔離虛擬機完成。

</details>

完成前檢查清單

- 已在虛擬機中建置並啟動開啟 KASAN 與除錯符號的 kernel
- 已以 QEMU `-s -S` 與 GDB 遠端連線，捕捉並分析至少一次 kernel panic
- 已使用 `dmesg` 與 KASAN 報告定位越界或使用後釋放錯誤
- 已使用 `ftrace` 追蹤系統呼叫並觀察檢查與使用之間的時機
- 已以 `crash` 分析 `vmcore` 並找出崩潰函式
- 未針對生產環境或他人系統進行攻擊與探測

---

**上一課：** [lesson4](./lesson4.md)　｜　**回專家目錄：** [../reverse-r3.html](../reverse-r3.html)　｜　**下一課：** [lesson6](./lesson6.md)

---
