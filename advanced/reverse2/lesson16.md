---
layout: page
title: "R216：從 crash 到根因（triage 與最小化）"
---

### 1. 概念講解

Crash（當機）是指程式執行時發生嚴重錯誤而被作業系統強制終止，常見表現為段錯誤（segmentation fault）或非法指令。
Crash 存在是因為程式碼中有邏輯錯誤，導致程式試圖存取不屬於它的記憶體、除以零或執行無效指令，作業系統為保護整體系統必須介入終止。
在逆向中，crash 是重要的切入點，因為它通常暗示記憶體被損壞或控制流被劫持，可能是可利用的安全漏洞，也可能只是無害錯誤。
Triage（分類）是 crash 發生後的第一步，目標是判斷這個 crash 是否值得深入分析，以及優先級高低，避免在大量雜訊中浪費時間。
不是每個 crash 都是安全漏洞，許多 crash 僅導致拒絕服務（DoS），無法發展成執行任意程式碼的 exploit，必須透過分析才能區分。
最小化（minimization）是將導致 crash 的輸入檔縮小到仍能觸發 crash 的最小片段，移除與 crash 無關的雜訊資料。
最小化的存在是因為 fuzzer 產生的 crash 輸入通常很大且含大量無關位元組，直接分析會干擾除錯與根因定位。
根因（root cause）是導致 crash 的程式邏輯錯誤，例如邊界檢查缺失、釋放後使用或指標未初始化，而非 crash 發生時停下的那條指令。
常見誤解以為 crash 發生的位址就是漏洞位置，實際上 crash 位址常是損壞後的副作用，真正的漏洞可能在更早的函式呼叫。
常見誤解以為 crash 一定可利用，實際上許多 crash 僅是程式中止，是否可發展成 exploit 需檢查控制流與記憶體是否可被攻擊者控制。
可重現性是根因分析的前提，若無法在相同環境下重複觸發相同 crash，就無法穩定定位根因或驗證修補是否有效。
環境一致性同樣重要，編譯器版本、優化等級、執行參數與系統函式庫版本都會影響 crash 是否發生及其表現形式。
記錄 crash 條件與標籤（如輸入檔、編譯方式、crash 位址）方便後續比較不同版本、進行回歸測試與確認修補效果。
從 crash 到 exploit 還有很長一段距離，crash 只證明記憶體損壞，不代表攻擊者能控制執行流程，進一步分析才能判斷可利用性。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害練習程式，不得針對真實服務、商業軟體或他人系統進行未經授權的測試。
先撰寫一個故意有 null pointer dereference 的無害 C 程式，供練習用：

```c
#include <stdio.h>
int main(int argc, char **argv) {
    FILE *f = fopen(argv[1], "r");
    int c = fgetc(f);  /* 若 fopen 失敗 f 為 NULL，此處會 crash */
    printf("%c\n", c);
    fclose(f);
    return 0;
}
```

用一般編譯器編譯該練習程式，產生可供 crash 的二進位檔（Linux 上執行）：

```bash
gcc -o nullcrash nullcrash.c
```

不傳遞任何參數執行，觸發 crash 並觀察 shell 回傳的終止訊號：

```bash
./nullcrash
echo $?
```

用 gdb 載入練習程式並執行，重現 crash 後查看呼叫堆疊，找出 crash 發生的函式與位址：

```bash
gdb --args ./nullcrash
(gdb) run
(gdb) backtrace
(gdb) info registers
(gdb) x/i $rip
```

用 x 指令檢視 crash 附近的記憶體與指令，判斷是否為 null 指標參考、緩衝區溢出或其他漏洞類型：

```bash
(gdb) x/10i $rip-20
(gdb) x/wx $rdi
```

若搭配 fuzzer 產生的 crash 輸入檔，可將該輸入當參數傳入 gdb 重現特定 crash 條件：

```bash
gdb --args ./practice_parser crash_input.bin
(gdb) run
```

用 afl-tmin（或自行撰寫 python 腳本）將 crash 輸入最小化，縮小到仍能觸發 crash 的最小位元組：

```bash
afl-tmin -i out/crashes/id:000001 -o crash_min.bin
```

用 xxd 檢視最小化後的輸入，確認哪些位元組對觸發 crash 有實際影響，移除無關雜訊：

```bash
xxd crash_min.bin
```

每一步分析後應記錄「編譯方式、crash 位址、backtrace 最上層幾個函式、最小化後輸入長度、暫存器關鍵值」，比無目標地亂試更有效率。

### 3. 作業

1. 說明 triage 與 minimization 的差別，以及為什麼 crash 分析兩者都需要（概念驗證題）。
2. 舉一個「crash 發生位址不等於漏洞根因」的具體情況，並說明根因可能在哪（概念驗證題）。
3. 列出三個「看似 crash 但不一定是安全漏洞」的情況，並簡述理由（概念驗證題）。
4. 編譯上面的 nullcrash 練習程式，不傳參數執行觸發 crash，再用 gdb 擷取 backtrace 與 crash 指令，記錄 crash 位址（實作題；僅限本機無害練習程式）。
5. 撰寫一個 python 腳本，對一個自製的含無關雜訊的 crash 輸入進行簡單最小化，找出仍能觸發 crash 的最小位元組，並說明縮小前後的差別（實作題）。

### 4. 分級提示

提示一：triage 是判斷 crash 值不值得深入與優先級，minimization 是把輸入縮小到只剩觸發 crash 的關鍵位元組，前者決定「要不要看」，後者讓「看起來更乾淨」。

提示二：crash 位址只是 CPU 停下的地方，常是因記憶體已被損壞後才停下的，真正的漏洞通常在更早處理輸入的函式，需要沿 backtrace 往上追溯。

提示三：用 gdb 的 backtrace 可看到呼叫堆疊，x/i $rip 可看到當前指令，info registers 查看暫存器，這三個指令通常足夠判斷 crash 是 null 指標參考或其他類型。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. triage 的是「這個 crash 嚴重嗎？值得深挖嗎？」，決定分析優先順序；minimization 是「把輸入檔砍到只剩仍能 crash 的最小片段」，移除雜訊方便後續除錯，兩者分別解決「要不要看」與「怎麼看得更清楚」。
2. 例如程式讀取輸入長度後直接 memcpy 到固定緩衝區，crash 可能在 strcpy 內部的記憶體操作處停下，但根因其實是前面沒檢查輸入長度是否超過緩衝區大小。
3. 例如：輸入不符合預期格式導致程式主動呼叫 exit()；資源耗盡（如開啟過多檔案）導致失敗中止；針對特定平台的指令在不支援的 CPU 上執行，這些屬於錯誤處理而非可利用漏洞。
4. 執行 ./nullcrash 不傳參數會導致 fopen 回傳 NULL，fgetc 參考 null 指標觸發段錯誤，gdb backtrace 最上層應在 fgetc 與 main，x/i $rip 會顯示從記憶體位址 0 讀取的指令，crash 位址通常為 0x0 附近。
5. python 腳本可嘗試移除輸入中不影響 crash 的區塊（例如重複填充的 'A'），每次移除後再執行目標程式確認是否仍 crash，最終縮小到只剩觸發漏洞的關鍵幾個位元組，例如長度欄位與溢出資料。

</details>

### 完成前檢查清單

- 已理解 triage、minimization 與根因的概念及其差別
- 已用 gdb 對自己的無害練習程式擷取 backtrace、暫存器與 crash 指令
- 已將 crash 輸入最小化，並用 xxd 確認關鍵位元組
- 作業 1-5 題皆已完成，且未複製其他人的答案
- 所有練習僅使用自己編譯的無害程式，未針對真實服務或他人系統進行測試


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：crash triage 題。拆解切入：最小化後看堆疊與存取類型，分清是真漏洞還是單純空指標，根因寫得出來才算解完。
配套練習在 ctf-labs 的 `r216/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R215](lesson15.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R217](lesson17.md)
