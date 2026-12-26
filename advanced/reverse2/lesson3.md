---
layout: page
title: "R203：系統呼叫與 syscall table 怎麼看"
---

### 1. 概念講解
系統呼叫（system call，syscall）是使用者模式程式向核心請求服務的正式介面，例如開啟檔案、讀取網路、建立處理序等都必須透過 syscall。
使用者程式不能直接呼叫核心內部函式，必須透過 CPU 特殊指令切換到核心模式，這樣核心才能驗證權限並安全執行操作。
x86_64 架構使用 `syscall` 指令進入核心，舊式 x86 架構則常用 `int 0x80` 或 `sysenter`，不同架構的 syscall 編號與約定不相同。
syscall table（系統呼叫表，sys_call_table）是核心內部的一個陣列，索引值即為 syscall 編號，每個項目儲存對應核心函式的記憶體位址。
當程式發出 `write(1, "hi", 2)` 時，核心會根據編號 1 在 syscall table 中找到 `sys_write` 函式位址，然後跳過去執行。
逆向工程師要看 syscall table，是因為rootkit 與惡意驅動常常修改這個表，把原本的 syscall 指向惡意函式，以攔截檔案、網路或鍵盤輸入。
/proc/kallsyms 與 /boot/System.map 記錄核心符號位址，其中 sys_call_table 的位址可用來找到表格在記憶體中的確切地點。
現代 Linux 核心預設將 syscall table 設為唯讀（透過 CR0.WP 與 KPP 等機制），直接寫入會導致核心恐慌，這是防止惡意模組輕易鉤住 syscall 的保護。
strace 可監視一個程式發出了哪些 syscall 與傳入什麼參數，ltrace 則監視函式庫呼叫，兩者都是理解程式與核心互動的重要工具。
常見誤解以為 syscall table 在所有系統上位置固定，實際上位置隨核心版本與編譯選項而變，且每次開機可能因 KASLR 而不同。
另一個誤解以為 reverse syscall 必須修改 syscall table，事實上僅讀取表格與觀察呼叫即可分析行為，修改表格屬於進階主題且具破壞性。
逆向 syscall 時需要理解呼叫約定（引數放在什麼暫存器）、syscall 編號對照表與核心與使用者空間的記憶體複製規則（如 copy_from_user）。
工具選擇會影響分析深度：strace 看外部行為，GDB 與 kallsyms 看內部位址，ftrace 則能追蹤核心內部函式呼叫。
Linux 核心 reverse 需在虛擬機中進行，避免誤修改 syscall table 導致主機無法開機。
x86_64 中 syscall 引數依序放在 rdi、rsi、rdx、r10、r8、r9，rax 儲存 syscall 編號，這是與使用者層函式呼叫約定不同的重點。
syscall 與一般函式呼叫的差別在於前者會發生特權層級切換，核心會驗證引數合法性並複製使用者空間資料，避免惡意程式傳入非法指標。
syscall 編號對照表通常位於核心原始碼與 header 檔中，不同架構（x86、x86_64、ARM）的編號完全不同，逆向時務必確認目標架構。
核心在處理 syscall 時會將使用者空間的指標與資料複製到核心空間，這個過程稱為 copy_from_user / copy_to_user，若檢查不嚴格會產生權限提升漏洞。
KASLR（核心地址空間配置隨機化）會讓 sys_call_table 等核心符號的位址每次開機都不同，逆向時需先洩漏或查表取得正確位址，不能假設固定地址。
CR0.WP 位元控制核心是否允許寫入唯讀頁面，現代核心會開啟此機制防止惡意模組直接修改 syscall table，這也是直接 Hook syscall 變得困難的原因。
syscall table 不僅用於正常分派，也是偵測rootkit 的關鍵：若表格中的某個項目指向非核心模組區塊的位址，極可能是惡意鉤子。
分析 syscall 時應區分「觀察」與「修改」：觀察 sys_call_table 與呼叫行為屬於安全分析，修改表格則涉及核心完整性破壞，僅在隔離虛擬機中嘗試。
每個架構的 syscall 列表長度也不同，x86_64 有數百個 syscall，reverse 時應以目標系統的 header 檔為準，不要混用不同架構的對照表。

### 2. 指令與工具
以下所有練習皆使用你自己編譯的無害程式或公開 CTF 挑戰題，不碰真實惡意樣本，不教修改商業軟體或反作弊的 syscall。

監視程式發出的系統呼叫：
```bash
# 編譯一個簡單的練習程式
gcc -o hello hello.c
# 監視 hello 程式發出的所有 syscall
strace -o hello.trace ./hello
# 只監視開啟與讀取檔案相關的 syscall
strace -e trace=open,openat,read,write ./hello
cat hello.trace
```
第一步：`strace -o hello.trace ./hello` 執行程式並將所有 syscall 紀錄到檔案，觀察程式與核心的互動。
第二步：`-e trace=` 篩選特定 syscall，例如只看檔案開啟與讀寫，減少雜訊專注於關鍵行為。
第三步：檢視 trace 檔案，每一行記錄 syscall 名稱、引數與回傳值，這些都是反組譯時驗證行為的依據。
第四步：比對 strace 輸出與程式原始碼，確認每個 syscall 對應哪個程式邏輯，例如 `openat` 對應開啟檔案、`write` 對應輸出內容。

查看 syscall table 與核心符號位址：
```bash
# 查看系統呼叫編號對照表
cat /usr/include/asm/unistd_64.h | grep __NR_
# 查看 sys_call_table 位址（需 root，且現代核心可能隱藏）
sudo cat /proc/kallsyms | grep sys_call_table
sudo cat /boot/System.map-$(uname -r) | grep sys_call_table
```
第一步：`/usr/include/asm/unistd_64.h` 定義 x86_64 的 syscall 編號，例如 __NR_write 等於 1，這是對照表的來源。
第二步：`/proc/kallsyms` 紀錄核心符號位址，搜尋 `sys_call_table` 可得表格在記憶體中的位址，供 GDB 下斷點使用。
第三步：`/boot/System.map-$(uname -r)` 是開機時產生的符號映射表，與 kallsyms 功能類似，常用於離線分析。
第四步：若 `/proc/kallsyms` 被隱藏或限制，可嘗試讀取 `/boot/System.map` 或使用 `grep` 搜尋符號，這都是非破壞性的資訊蒐集方式。

反組譯並對照 syscall：
```bash
# 反組譯練習程式，尋找 syscall 指令
objdump -d hello | grep -B 5 -A 5 syscall
# 使用 GDB 在 syscall 處下斷點
gdb ./hello
(gdb) break *0x<位址>
(gdb) run
(gdb) info registers rax
```
第一步：`objdump -d` 反組譯程式，尋找 `syscall` 指令，這是使用者程式進入核心的切入點。
第二步：`gdb` 在 syscall 指令處下斷點，暫停執行時檢視 `rax` 暫存器，x86_64 中 rax 儲存 syscall 編號。
第三步：根據寄存器值與引數暫存器（rdi、rsi、rdx...）判斷程式呼叫了哪個 syscall 與傳入什麼參數。
第四步：觀察 syscall 回傳值（rax），判斷核心是否成功執行該操作，回傳負值通常代表錯誤碼。

### 3. 作業
1. 解釋為什麼使用者模式程式不能直接呼叫核心內部函式，必須透過 syscall 與 CPU 特殊指令切換模式？
2. 在 x86_64 上，syscall 編號存放在哪個暫存器？write 的 syscall 編號是多少？
3. 使用 strace 監視你自己編譯的練習程式，列出它發出的前五個 syscall 名稱與各自回傳值。
4. 使用 `cat /proc/kallsyms` 或 `/boot/System.map` 找出 `sys_call_table` 的位址，並說明這個位址在逆向時的用途。
5. 說明 strace 與 ltrace 的差別，以及為什麼逆向時可能兩者都需要用到。

### 4. 分級提示
提示一：使用者程式運行在較低特權等級，直接呼叫核心函式會觸發保護例外，必須透過 `syscall` 指令切換到核心模式並由核心驗證權限。
提示二：x86_64 的 syscall 編號放在 `rax` 暫存器，`__NR_write` 在 `/usr/include/asm/unistd_64.h` 中定義為 1。
提示三：`strace` 輸出每一行格式為「syscall(引數) = 回傳值」，前五個通常是與程式啟動與庫載入相關的 syscall；`sys_call_table` 位址用於在記憶體中找到系統呼叫分派表，進一步分析是否被惡意模組鉤住。
提示四：strace 監視的是程式與核心之間的系統呼叫，ltrace 監視的是函式庫（如 libc）之間的呼叫，兩者觀察層級不同，逆向時可互補使用。
提示五：`syscall` 指令執行後，CPU 會切換到核心模式並根據寄存器中的編號從 syscall table 查找對應函式，執行完畢後透過 `sysret` 指令回到使用者模式。
<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>
1. 使用者程式無權直接執行核心特權指令或存取核心記憶體，`syscall` 指令會觸發硬體例外交由核心處理，確保所有硬體與資源存取都經過核心驗證。
2. x86_64 中 syscall 編號存於 `rax`，write 的編號為 1（`__NR_write = 1`）。
3. strace 輸出範例：`execve("./hello", [...]) = 0`、`brk(NULL) = 0x...`、`mmap(NULL, ...) = 0x...`、`openat(AT_FDCWD, "./hello", O_RDONLY) = 3` 等，具體依程式而定。
4. `/proc/kallsyms` 輸出範例：`ffffffff81a00020 R sys_call_table`，位址 ffffffff81a00020 即為表格起始位址，逆向時可據此遍歷表格項目或在 GDB 下斷點觀察分派行為。
5. strace 觀察的是使用者程式向核心發出的 syscall，ltrace 觀察的是使用者程式呼叫共享函式庫（如 printf 對應的 libc 函式），逆向時兩者可互補：strace 看核心邊界行為，ltrace 看函式庫邏輯。
6. `syscall` 指令執行後，CPU 會切換到核心模式並根據寄存器中的編號從 syscall table 查找對應函式，執行完畢後透過 `sysret` 指令回到使用者模式。
7. `sysret` 是從核心模式返回使用者模式的特權指令，搭配 `syscall` 組成完整的系統呼叫進出流程。
8. 分析 syscall 時務必確認目標架構（x86_64 vs x86），兩者的 syscall 編號與呼叫約定完全不同，混用會導致分析錯誤。
9. 現代核心對 syscall table 的寫入保護（CR0.WP、KPP）是防禦層，逆向學習時應僅讀取與觀察，不要嘗試在實體主機上修改。
10. 所有練習請限定在虛擬機中進行，避免誤修改核心結構導致主機無法開機或資料遺失。
</details>

完成前檢查清單
- 確認練習程式皆為自己編譯的無害檔，未碰觸真實惡意樣本
- 確認未教導修改商業軟體或反作弊的 syscall table
- 確認每題都有對應提示與參考作答
- 確認導覽列連結正確指向上一課與下一課
- 確認文件行數落在 110-160 行之間


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：DEF CON quals 類 syscall 題。拆解切入：把題目用的 syscall 號碼對回 table，確認它繞過了哪層 libc 包裝，藏的行為通常在冷門 syscall。
配套練習在 ctf-labs 的 `r203/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---
上一課：R202 | 回目錄：../reverse-r2.html | 下一課：下一套：專家 Reverse → ../reverse-r3.html