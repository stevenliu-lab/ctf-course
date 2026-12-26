---
layout: page
title: "R201：Windows kernel 架構與 driver 逆向入門"
---

### 1. 概念講解
Windows 核心（kernel）是作業系統最核心的軟體，負責管理 CPU、記憶體、硬體裝置與所有程式的執行，它以較高的特權等級運行。
使用者模式（user mode）程式如記事本、瀏覽器不能直接碰觸硬體，必須透過系統呼叫向核心請求服務，這就是保護機制存在的原因。
驅動程式（driver）是核心模式下運行的特殊程式，負責讓核心與具體硬體（如顯卡、網卡、印表機）溝通，所以驅動擁有幾乎完全的系統控制權。
Windows 將核心與使用者空間分開，目的是防止一般應用程式誤寫核心記憶體導致系統當機或被惡意程式完全控制。
逆向工程師要看驅動，是因為很多防毒軟體、遊戲反作弊、rootkit 都以驅動形式存在，直接在核心層隱藏行為，使用者層工具很難偵測。
驅動檔案通常是 PE 格式，副檔名為 .sys，與一般 .exe 結構類似，但進入點和輸出函式不同，主要是 DriverEntry 與 IRP 處理函式。
IRP（I/O Request Packet）是 Windows 核心用來表示一次 I/O 請求的資料結構，驅動註冊各種 IRP 處理常式來回應檔案、裝置或網路操作。
每個驅動物件（DRIVER_OBJECT）裡包含主要函式表（MajorFunction），陣列索引對應不同 IRP 主要功能代碼，逆向時可由此找到驅動處理什麼請求。
SSDT（系統服務描述表）紀錄核心系統服務函式的地址，惡意驅動常常修改 SSDT 來攔截系統呼叫，這是逆向與偵測的重要切入點。
常見誤解以為驅動就是「可以做任何事的程式」，實際上驅動仍受核心保護機制限制，錯誤的驅動會導致藍畫面（BSOD）。
另一個誤解以為 reverse driver 必須在真實惡意軟體上練習，事實上自己編譯一個簡單驅動並放在虛擬機即可安全學習。
逆向驅動時需要同時理解 PE 檔結構、核心 API 命名慣例（如 IoCreateDevice、ZwCreateFile）與呼叫約定。
工具選擇會影響分析深度：靜態反編譯看邏輯，動態除錯看執行時行為，兩者結合才能得到完整圖景。
Windows 核心逆向的門檻較高，建議先在虛擬機中關閉驅動程式簽章強制（Driver Signature Enforcement），方便載入自己編譯的無簽章練習驅動。
驅動與一般應用程式最大的差別在於沒有主視窗與訊息迴圈，它以事件驅動方式回應核心發來的 IRP，所以分析重點在於處理常式而非使用者介面。
Kernel Mode 與 User Mode 的切換是透過系統呼叫門（syscall gate）或中断發生的，這段切換開銷也是為什麼頻繁的 I/O 操作會影響效能。
驅動可以建立裝置物件（Device Object）與符號連結（Symbolic Link），讓使用者層程式透過 CreateFile 與它通訊，這是驅動與應用程式互動的關鍵入口。
逆向時若發現驅動建立了不尋常的符號連結或註冊了大量 IRP 處理常式，往往暗示該驅動提供了某些隱藏或特殊的系統功能。

驅動能夠存取所有物理記憶體，這使得它成為惡意軟體隱藏行為的理想位置，但也意味著任何程式錯誤都可能直接導致系統當機。
PE 檔的 .sys 副檔名只是約定，實際上它仍可被一般 PE 解析工具開啟，差別在於進入點與匯出表的內容約定。
Kernel Mode 與 User Mode 的切換是透過系統呼叫門（syscall gate）或中断發生的，這段切換開銷也是為什麼頻繁的 I/O 操作會影響效能。
驅動可以建立裝置物件（Device Object）與符號連結（Symbolic Link），讓使用者層程式透過 CreateFile 與它通訊，這是驅動與應用程式互動的關鍵入口。
簽章強制機制（Driver Signature Enforcement）是 Windows 防止未簽章驅動載入的安全措施，逆向練習時常需在虛擬機中關閉它以載入自編 .sys 檔。
在虛擬機中關閉簽章強制後，請記得僅在該隔離環境中測試，不要將未簽章驅動載入實體主機。

### 2. 指令與工具
以下所有練習檔皆由你自己編譯或使用公開 CTF 挑戰題，不碰真實惡意樣本，不教繞過商業授權或反作弊。

編譯與載入練習驅動（在 Windows 虛擬機中進行）：
```bat
:: 編譯範例：使用 WDK 與 MSBuild 編譯 .sys 檔
msbuild MyDriver.vcxproj /p:Configuration=Release /p:Platform=x64
:: 查詢已安裝驅動
sc query type= driver
:: 啟動與停止驅動（需系統管理員權限）
sc start MyDriver
sc stop MyDriver
```
第一步：用 `sc query type= driver` 確認哪些驅動已載入，找到練習驅動的名稱與目前狀態。
第二步：用 `sc start` / `sc stop` 控制驅動載入與卸載，觀察是否成功與是否造成藍畫面。

靜態分析驅動檔：
```bash
# 用 objdump 查看 .sys 的區段與進入點（也可用 IDA / Ghidra 開啟）
objdump -h MyDriver.sys
objdump -d MyDriver.sys | grep -A 20 DriverEntry
```
第一步：`objdump -h` 查看 .text、.data、.rdata 等區段，確認這是 PE 檔並找到程式碼區段。
第二步：反組裝並尋找 `DriverEntry`，這是驅動的進入點，所有初始化與裝置物件建立都從這裡開始。

使用 WinDbg 進行核心除錯（需兩台電腦或虛擬機 KDCOM 連線）：
```text
kd> !drvobj MyDriver 1
kd> !irp <irp_address>
kd> u DriverEntry
```
第一步：`!drvobj` 列出驅動物件與 MajorFunction 表，找出哪些 IRP 主要功能被處理。
第二步：`u` 反組裝指定函式，觀察呼叫了哪些核心 API 與存取了什麼記憶體。
第三步：`!irp` 檢視 I/O 請求封包內容，了解上層傳來什麼操作。

輔助工具：
```text
DriverView：查看系統載入的驅動列表、版本與路徑
fltmc：列出微型檔案系統篩選驅動（minifilter）
osrloader：載入與卸載無簽章練習驅動的輔助工具
```
DriverView 讓你快速掃描哪些驅動在運行，fltmc 則顯示檔案系統層的驅動，這些都是逆向前的資訊蒐集。

使用 Process Monitor 觀察驅動行為（選用，使用者層監視）：
```text
Procmon：設定過濾器只顯示與 MyDriver 相關的檔案與註冊表操作
```
第一步：開啟 Procmon 並加入過濾條件，只顯示進程名稱與練習驅動相關的事件。
第二步：觀察驅動建立了什麼檔案、修改了哪些註冊表機碼，這能協助驗證靜態分析的推斷。
第三步：將 Procmon 的紀錄與靜態反組譯結果對照，確認動態行為是否與程式碼邏輯一致。

### 3. 作業
1. 解釋使用者模式程式為何不能直接存取硬體，必須透過核心？這與驅動程式的特權等級有什麼關係？
2. 使用 objdump 或 IDA 開啟你自己編譯的 .sys 練習檔，找出 DriverEntry 位址，並列出它呼叫的前三個核心 API 名稱。
3. 在 Windows 虛擬機中執行 `sc query type= driver`，挑選三個已載入驅動，記錄它們的顯示名稱與目前狀態（RUNNING / STOPPED）。
4. 使用 DriverView 或 `fltmc`，找出系統中一個與檔案系統相關的驅動，並簡述你認為它主要處理什麼類型的 IRP 請求。
5. 說明 DriverEntry 與一般應用程式的 main 函式有什麼不同，以及為什麼驅動不需要主視窗。

### 4. 分級提示
提示一：使用者模式程式運行在較低特權環，直接發出硬體指令會觸發保護例外，必須透過系統呼叫進入核心。
提示二：DriverEntry 是 .sys 檔的進入點，反組裝時尋找標誌為 DriverEntry 的函式，查看它呼叫的函式名稱（導入表）。
提示三：`sc query` 的輸出中有 STATE 欄位，RUNNING 表示驅動已載入運行，STOPPED 表示未載入；DriverView 與 fltmc 的圖形介面可直接篩選檔案系統類型驅動。
<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>
1. 使用者模式程式運行在較低特權等級，直接操作硬體會觸發保護例外，交由核心統一管理可防止程式互相干擾或損壞系統；驅動程式則運行在核心模式，擁有較高特權，能直接與硬體溝通。
2. DriverEntry 通常位於 .text 區段開頭附近，常見呼叫包含 IoCreateDevice、IoCreateSymbolicLink、DriverObject->MajorFunction[] 等，具體依你編譯的程式碼而定。
3. `sc query type= driver` 輸出範例：SERVICE_NAME: MyDriver, STATE : 4 RUNNING，STATE 4 代表運行中，STATE 1 代表停止。
4. 檔案系統相關驅動常見處理 IRP_MJ_CREATE、IRP_MJ_READ、IRP_MJ_WRITE 等，用於攔截檔案開啟、讀取與寫入操作。
5. main 是應用程式進入點，執行完後程式會結束；DriverEntry 是驅動初始化函式，執行完後會註冊處理常式並留在記憶體中等待 IRP，驅動不需要主視窗因為它在核心層以事件驅動方式運作。
</details>

完成前檢查清單
- 確認自己編譯的練習驅動只在隔離虛擬機中運行
- 確認沒有碰觸真實惡意樣本或商業授權繞過
- 確認每題都有對應提示與參考作答
- 確認導覽列連結正確指向上一課與下一課
- 確認文件行數落在 110-160 行之間


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：FLARE-On / 惡意程式分析賽的 driver 題。拆解切入：先找 DriverEntry 與 MajorFunction 表，確認它攔哪類 IRP，再追 device 名稱與 IOCTL 碼；不要先讀全部函式。
配套練習在 ctf-labs 的 `r201/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---
上一課：中階 Reverse 目錄 ../reverse-r1.html | 回目錄：../reverse-r2.html | 下一課：R202