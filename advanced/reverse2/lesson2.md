---
layout: page
title: "R202：Linux kernel module 逆向"
---

### 1. 概念講解
Linux 核心模組（kernel module，LKM）是可以在核心運行時動態載入與卸載的程式，副檔名通常為 .ko。
核心模組運行在核心空間（kernel space），擁有與核心同樣的高特權，能直接存取硬體與修改核心資料結構。
Linux 將核心設計為可模組化，目的是避免把所有驅動與檔案系統都編進核心映像，只在需要時載入，節省記憶體並降低開機複雜度。
insmod 是最簡單的載入指令，直接指定 .ko 檔路徑；modprobe 則會處理模組相依性，自動載入所需的上層模組。
lsmod 顯示目前載入的模組清單與參考計數，dmesg 則顯示核心環狀緩衝區訊息，載入模組時常會印出除錯資訊。
逆向工程師要看核心模組，是因為rootkit、惡意防毒、遊戲反作弊常以模組形式隱藏行為，直接攔截系統呼叫或隱藏進程與檔案。
.ko 檔是 ELF 格式，與使用者層可執行檔結構相似，但符號表與區段較為特別，常見區段有 .text、.data、.rodata 與 .modinfo。
.modinfo 區段紀錄模組授權、作者、描述與相依性，modinfo 指令可直接解讀，這是逆向前的重要資訊來源。
核心符號表（/proc/kallsyms 與 /boot/System.map）記錄函式與變數位址，載入模組後的符號可由此解析，搭配反組裝找到關鍵函式。
常見誤解以為 insmod 載入的模組絕對安全，實際上模組一旦載入就能任意修改核心記憶體，錯誤的模組會導致核心恐慌（kernel panic）。
另一個誤解以為所有模組都可見，惡意模組可藉由隱藏自身在 lsmod 清單或攔截讀取來逃避偵測，這就是逆向模組的價值所在。
逆向核心模組時需要同時理解 ELF 結構、核心 API 命名（如 register_chrdev、copy_to_user）與模組載入與卸載流程。
工具選擇會影響分析深度：靜態反編譯看邏輯，動態除錯看執行時行為，ftrace 與 SystemTap 則能觀察核心事件追蹤。
Linux 核心模組逆向的門檻較高，建議先在虛擬機中關閉核心模組簽章強制，方便載入自己編譯的無簽章練習模組。
模組卸載時會呼叫 cleanup_module 函式，這是釋放資源與註冊鉤子的關鍵時刻，逆向時應同時檢視 init 與 cleanup 兩個函式。
模組之間可能有相依性，例如檔案系統模組依賴 VCS 層，載入順序錯誤會導致模組無法初始化，這也是分析時需注意的細節。
模組參數可在載入時透過 modprobe 或 insmod 傳入，例如 `insmod mymodule.ko debug=1`，這些參數會出現在 /sys/modules/ 下，對除錯與行為觀察很有幫助。
某些模組會建立 /proc 或 /sys 下的介面檔案，讓使用者層程式讀寫設定，逆向時檢視這些介面的讀寫函式能揭示模組對外的控制介面。

### 2. 指令與工具
以下所有練習檔皆由你自己編譯或使用公開 CTF 挑戰題，不碰真實惡意樣本，不教繞過商業授權或反作弊。

編譯與載入練習模組（在 Linux 虛擬機中進行）：
```bash
# 編譯範例：使用 Makefile 與 kernel headers 編譯 .ko 檔
make -C /lib/modules/$(uname -r)/build M=$(pwd) modules
# 查詢模組資訊
modinfo mymodule.ko
# 載入與卸載模組（需 root 權限）
sudo insmod mymodule.ko
sudo rmmod mymodule
# 查看載入模組與核心訊息
lsmod | grep mymodule
dmesg | tail -n 20
```
第一步：`make` 編譯出 .ko 檔，確認無錯誤後再載入，避免造成虛擬機核心恐慌。
第二步：`modinfo` 查看模組授權、相依性與參數，判斷這個模組做什麼用、需要哪些其他模組。
第三步：`insmod` 載入模組，`rmmod` 卸載模組，`dmesg` 觀察核心印出的載入訊息與任何除錯輸出。

靜態分析 .ko 檔：
```bash
# 查看 ELF 區段與符號
readelf -h mymodule.ko
readelf -S mymodule.ko
nm mymodule.ko | grep -i init
# 反組裝模組程式碼（也可用 IDA / Ghidra 開啟）
objdump -d mymodule.ko | grep -A 30 init_module
```
第一步：`readelf -S` 查看 .text、.data、.modinfo 等區段，確認這是 ELF 核心模組並找到程式碼區段。
第二步：`nm` 列出符號表，尋找 `init_module` 與 `cleanup_module`，這兩個是模組載入與卸載的進入點。
第三步：`objdump -d` 反組裝，觀察初始化函式註冊了什麼裝置、檔案系統或鉤子。
第四步：比對 init 與 cleanup 兩個函式的反組裝結果，確認模組載入與卸載時的資源配置與釋放是否對稱。

動態追蹤模組行為：
```bash
# 查看符號位址
cat /proc/kallsyms | grep mymodule
# 使用 ftrace 追蹤核心函式呼叫
echo function_graph > /sys/kernel/debug/tracing/current_tracer
echo mymodule_init > /sys/kernel/debug/tracing/set_ftrace_filter
cat /sys/kernel/debug/tracing/trace_pipe
```
第一步：`/proc/kallsyms` 解析模組函式在核心記憶體中的位址，供除錯器下斷點使用。
第二步：ftrace 設定函式圖形追蹤器，觀察模組初始化時呼叫了哪些核心函式與傳入什麼參數。

使用 GDB 與 kgdb 除錯核心模組（需設定核心除錯環境）：
```text
(gdb) target remote /dev/ttyS0
(gdb) symbol-file mymodule.ko
(gdb) break init_module
(gdb) continue
```
第一步：`target remote` 連線到目標虛擬機的核心除錯埠，啟動遠端除錯。
第二步：`symbol-file` 載入 .ko 的符號表，讓 GDB 能識別模組內的函式名稱。
第三步：`break init_module` 在模組初始化函式下斷點，`continue` 繼續執行直到觸發。

### 3. 作業
1. 解釋 Linux 核心模組為何要設計成可動態載入與卸載，與把所有功能編進核心映像相比有什麼優缺點？
2. 使用 modinfo 與 readelf 開啟你自己編譯的 .ko 練習檔，列出模組授權與 .text 區段的虛擬位址。
3. 在 Linux 虛擬機中執行 `lsmod` 後，挑選三個載入的模組，記錄它們的名稱與參考計數（Used by）。
4. 使用 `cat /proc/kallsyms` 找出一個載入模組的符號位址，並用 objdump 反組裝對應函式的前十條指令。
5. 說明 init_module 與 cleanup_module 兩個函式分別在什麼時候被呼叫，以及為什麼逆向時需要同時檢視兩者。

### 4. 分級提示
提示一：核心模組可依需求載入，避免把所有驅動編進核心映像造成開機慢與記憶體浪費，缺點是載入時機與相依性需正確管理。
提示二：`modinfo` 顯示模組中繼資料，`readelf -S` 列出 ELF 區段，.text 區段即為程式碼區，Virtual Address 欄位即為區段位址。
提示三：`lsmod` 輸出的第三欄為參考計數，表示有多少個其他模組或程式正在使用這個模組；`/proc/kallsyms` 格式為「位址 符號類型 符號名稱」。
提示四：init_module 在模組載入時執行，負責註冊裝置與鉤子；cleanup_module 在模組卸載時執行，負責釋放資源，兩者互為對稱。
<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>
1. 優點是節省記憶體、可熱插拔驅動、降低核心映像大小；缺點是載入時機與相依性複雜，模組載入錯誤可能導致 kernel panic。
2. modinfo 的 license 欄位常見為 GPL；readelf -S 的 .text 區段會列出 Address 與 Offset，取 Address 欄位即為虛擬位址。
3. lsmod 輸出範例：mymodule 12345 2 used_by，參考計數 2 表示有兩個使用者或模組依賴它。
4. `/proc/kallsyms` 範例：ffffffffc0001000 t mymodule_init，取位址 ffffffff c0001000，用 objdump 反組裝對應位址後的前十條指令。
5. init_module 對應 insmod 時的初始化，cleanup_module 對應 rmmod 時的清理，逆向時需檢視兩者以了解模組完整的生命週期與資源佔用。
</details>

完成前檢查清單
- 確認自己編譯的練習模組只在隔離虛擬機中載入
- 確認沒有碰觸真實惡意樣本或商業授權繞過
- 確認每題都有對應提示與參考作答
- 確認導覽列連結正確指向上一課與下一課
- 確認文件行數落在 110-160 行之間


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：kernel pwn 入門賽的 module 題。拆解切入：先看 module_init 註冊了什麼裝置與 ioctl handler，逆向重點是使用者可控輸入進 kernel 的那條路。
配套練習在 ctf-labs 的 `r202/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---
上一課：R201 | 回目錄：../reverse-r2.html | 下一課：R203