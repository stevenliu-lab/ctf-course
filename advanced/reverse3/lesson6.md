---
layout: page
title: "R306：hypervisor 與虛擬化逃逸概念"
---

### 1. 概念講解

Hypervisor 是建立與管理虛擬機的軟體層，位於客體作業系統與實體硬體之間，負責虛擬化 CPU、記憶體、裝置與 I/O，讓多個客體作業系統在同一台實體機上隔離運行。

虛擬化逃逸（VM Escape）是指客體作業系統中的程式突破 hypervisor 的隔離，執行於 hypervisor 層級，甚至存取實體主機與其他客體的資源，這是虛擬化環境中最嚴重的隔離失敗之一。

常見的逃逸路徑包括虛擬裝置模擬中的記憶體損壞（例如模擬網路卡、磁碟控制器與 GPU）、hypervisor 與客體之間共享記憶體的協定漏洞，以及 I/O 陷阱（VM Exit）處理邏輯的錯誤。

當客體觸發特權指令或 I/O 存取時，CPU 會發生 VM Exit 交給 hypervisor 處理，若 hypervisor 對客體提供的參數未驗證，就可能造成越界讀寫或控制流劫持。

現代處理器提供 Intel VT-x 與 AMD-V 硬體虛擬化擴展，並搭配 EPT（擴展頁表）與 IOMMU 進行記憶體與 DMA 隔離，但組態錯誤仍可能被繞過。

研究虛擬化逃逸的目的在於理解隔離邊界在哪裡、如何驗證客體輸入，並學習在受控實驗室中重現與分析 hypervisor 崩潰。

所有實驗必須在隔離實驗室機器或嵌套虛擬化環境中進行，使用 QEMU/KVM、Xen 或 VirtualBox 的除錯版本，絕不針對雲端服務商或他人虛擬機進行攻擊。

### 2. 指令與工具

建置除錯 QEMU：從原始碼編譯 QEMU，啟用除錯符號與 Assert，並搭配 KVM 加速客體執行。

啟動客體：`qemu-system-x86_64 -enable-kvm -m 2G -smp 2 -drive file=disk.img -netdev user,id=net0 -device e1000,netdev=net0`，在隔離環境中運行客體作業系統。

遠端除錯：加上 `-s -S` 參數讓 QEMU 開啟 GDB 埠並暫停等待，再以 `gdb` 連線除錯 hypervisor 與客體。

記憶體檢查：使用 AddressSanitizer 編譯 QEMU，或搭配 Valgrind，在虛擬裝置模擬程式碼中偵測越界與使用後釋放。

裝置模糊測試：使用 QEMU 內建的裝置模糊測試框架，或搭配 `syzkaller` 與 `triforceAFL++`，對虛擬網路卡與磁碟控制器發送異常 I/O 封鎖。

VMExit 追蹤：啟用 QEMU/KVM 的 VMExit 記錄，觀察客體觸發特權指令與 I/O 時，hypervisor 處理的參數與路徑。

硬體虛擬化檢查：使用 `cpuid` 檢查客體是否可見 VT-x/AMD-V，並確認 EPT 與 IOMMU 組態正確，避免隔離被繞過。

快照與還原：使用 QEMU 快照（`-snapshot` 或 `savevm`/`loadvm`）在崩潰前後還原狀態，方便重複重現相同觸發條件。

### 3. 作業（3-5題）

1. 使用 QEMU 啟動除錯客體，搭配 GDB 遠端除錯，觸發一次模擬網路卡的異常封包處理並觀察 QEMU 崩潰，說明虛擬裝置模擬的隔離邊界。
2. 撰寫一個在客體中讀取越界 I/O 連接埠的小程式，觀察 hypervisor 處理 VMExit 時的行為，並說明未驗證參數的風險。
3. 啟用 QEMU AddressSanitizer，對虛擬磁碟控制器發送異構結構的 I/O 請求，記錄崩潰報告並分析根本原因。
4. 使用 `cpuid` 與 `dmesg` 確認客體中的 EPT 與 IOMMU 組態，說明硬體虛擬化擴展如何提供記憶體與 DMA 隔離。
5. 撰寫一份研究報告，記錄在隔離實驗室中重現 hypervisor 崩潰的完整過程，包括建置參數、觸發腳本、除錯紀錄與緩解建議。

### 4. 分級提示

提示一：關注虛擬裝置模擬程式碼如何解讀客體提供的封包長度與指標，是否在複製前做完整邊界檢查。

提示二：開啟 QEMU AddressSanitizer 後，越界與使用後釋放會在標準錯誤輸出詳細報告，搭配 GDB 可直接定位錯誤指令。

提示三：使用 QEMU `-s -S` 與 GDB 在 VMExit 處理路徑下斷點，觀察客體傳入的參數如何影響 hypervisor 的記憶體存取。

<details>
<summary>參考作答（摺疊）</summary>

作業 1：啟動 QEMU 與 `-s -S`，客體發送畸形網路封包至模擬 e1000 網路卡，若 QEMU 模擬程式碼未檢查封包長度就會越界讀取並崩潰，GDB 可檢查崩潰時的指令與堆疊，說明虛擬裝置模擬即為隔離邊界。

作業 2：客體執行 `in`/`out` 指令存取越界 I/O 連接埠，觸發 VMExit 交給 KVM/QEMU 處理，若 hypervisor 未驗證連接埠編號與存取寬度，可能讀寫錯誤記憶體區域。

作業 3：以 AddressSanitizer 編譯 QEMU，向虛擬磁碟控制器發送畸形分割表或指令結構，ASan 會在越界時輸出詳細錯誤訊息與配置/釋放堆疊，分析後可找出模擬程式碼缺失。

作業 4：在客體中執行 `cpuid` 查看虛擬化功能旗標，並檢查 `dmesg` 中 EPT/IOMMU 相關訊息，說明擴展頁表將客體實體地址映射到主機實體地址，IOMMU 則限制裝置 DMA 存取範圍。

作業 5：報告應包含 QEMU 建置與啟動命令、觸發腳本、GDB/ASan 輸出、根本原因分析與緩解建議，所有實驗在隔離實驗室或嵌套虛擬化環境完成。

</details>

完成前檢查清單

- 已在隔離實驗室機器或嵌套虛擬化環境中建置除錯版 QEMU/KVM
- 已以 `-s -S` 與 GDB 遠端除錯，捕捉並分析至少一次 hypervisor 崩潰
- 已搭配 AddressSanitizer 確認虛擬裝置模擬中的越界或使用後釋放
- 已追蹤 VMExit 並檢查客體傳入參數對 hypervisor 記憶體存取的影響
- 已確認客體中的 EPT 與 IOMMU 組態，理解硬體虛擬化隔離機制
- 未針對雲端服務商或他人虛擬機進行攻擊與探測

---

**上一課：** [lesson5](./lesson5.md)　｜　**回專家目錄：** [../reverse-r3.html](../reverse-r3.html)　｜　**下一課：** —（本系列完結）

---
