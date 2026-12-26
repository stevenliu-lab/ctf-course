---
layout: page
title: "R217：patch diffing（比較修補前後找漏洞）"
---

### 1. 概念講解

Patch diffing（補丁差異比較）是將修補前與修補後的兩個二進位檔（或原始碼）比較，找出被修改的函式、指令與控制流，進而推測修補了什麼漏洞。
這項技術存在的原因是廠商發布安全修補時，不一定詳細說明修了哪個漏洞，防禦者與攻擊者都想透過比較兩版本了解實際改動了什麼。
對逆向來說，patch diffing 可快速定位可疑函式，避免在整個程式中逐個函式反組譯尋找漏洞點，大幅縮短分析時間。
比較可以在二進位層級進行，觀察函式位址、指令序列、基本區塊與控制流圖（CFG）的新增、刪除或修改。
若能取得原始碼，也可直接用 diff 工具比較補丁前後的程式碼，這是最準確但並非總是可行的方式。
常見誤解以為函式位址不同就代表被修補，實際上編譯器優化、重排或不同編譯版本都會導致位址與指令序列變動，不見得代表漏洞被修。
常見誤解以為 patch diffing 直接給出 exploit，實際上它只找出「差異較大的函式」，還需要進一步分析修補前後的邏輯才能確認漏洞與可利用性。
函式匹配是 patch diffing 的關鍵，需判斷兩版本中哪個函式對應同一個邏輯，常見方法以函式名稱、控制流圖結構或指令相似度來匹配。
控制流圖比較會關注基本區塊是否被新增、刪除，邊界條件檢查是否被加入，這些往往直接對應安全修補內容。
版本一致性很重要，用相同編譯器與優化等級編譯的兩個版本比較起來較容易，雜訊較少，誤差較低。
BinDiff、Diaphora、radare2 與 Ghidra 都是常見的 patch diffing 工具，各自有不同的匹配與比較策略。
patch diffing 只能找出「已被修補」的漏洞，對尚未公開修補的零日漏洞無效，且已修補版本不能直接用來發展 exploit。
合法使用範圍限定在自己編譯的練習程式或公開 CTF 題目，不得對商業軟體或他人系統進行未經授權的逆向與比較分析。
從差異到漏洞還有分析步驟，找出差異函式後仍需了解修補前的邏輯缺失、輸入如何觸發、以及是否可被攻擊者控制。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害練習程式，或公開 CTF 題目，不得對商業軟體或他人系統進行未經授權的逆向比較。
先撰寫一個含整數溢位漏洞的無害 C 程式（易受攻擊版本）：

```c
#include <stdio.h>
#include <stdlib.h>
int main(int argc, char **argv) {
    int size = atoi(argv[1]);
    char *buf = malloc(size);
    if (buf == NULL) return 1;
    /* 漏洞：負數或過大的 size 會導致 malloc 行為異常 */
    for (int i = 0; i < size; i++) buf[i] = 'A';
    free(buf);
    return 0;
}
```

再撰寫修補後的版本，加入邊界檢查：

```c
#include <stdio.h>
#include <stdlib.h>
int main(int argc, char **argv) {
    int size = atoi(argv[1]);
    if (size <= 0 || size > 1024) return 1;  /* 修補：檢查邊界 */
    char *buf = malloc(size);
    if (buf == NULL) return 1;
    for (int i = 0; i < size; i++) buf[i] = 'A';
    free(buf);
    return 0;
}
```

分別編譯兩個版本，命名為 vuln 與 patched，方便比較：

```bash
gcc -o vuln vuln.c
gcc -o patched patched.c
```

用 objdump 反組譯兩個版本，並用 diff 比較指令序列的差異：

```bash
objdump -d vuln > vuln.asm
objdump -d patched > patched.asm
diff vuln.asm patched.asm
```

用 radare2 載入兩個版本，列出所有函式並觀察哪些函式的指令與基本區塊不同：

```bash
r2 -A vuln
[0x00001000]> afl
[0x00001000]> pd @ main
```

在 radare2 中使用比較指令（或搭配 r2diff 等外掛）找出兩個二進位檔中相同函式的差異區塊：

```bash
[0x00001000]> pd 40 @ sym.main
```

若能取得原始碼，直接用 diff 比較兩個 .c 檔，最直觀地看出補丁加入了哪些檢查：

```bash
diff vuln.c patched.c
```

用 strings 與 readelf 檢視兩個二進位檔的區段與匯入函式，確認修補有無引入新的庫函式或改變區段結構：

```bash
readelf -S vuln
readelf -S patched
strings vuln | sort > vuln.str
strings patched | sort > patched.str
diff vuln.str patched.str
```

每一步比較後應記錄「哪些函式有差異、差異在哪幾個基本區塊、新增了什麼檢查、是否與安全相關」，避免只看位址不同就下結論。

### 3. 作業

1. 說明為什麼用不同編譯器參數編譯的同一份原始碼，patch diffing 會出現位址與指令誤差，該如何減少誤差（概念驗證題）。
2. patch diffing 找出差異函式後，還需要做哪些步驟才能確認該差異對應真正的漏洞（概念驗證題）。
3. 列出 patch diffing 可能漏掉漏洞的兩種情況，並簡述理由（概念驗證題）。
4. 編譯上面 vuln 與 patched 兩個版本，用 objdump -d 與 diff 比較兩者指令差異，找出修補加入的檢查位於哪個函式（實作題；僅限本機無害練習程式）。
5. 用 radare2 載入兩個版本，列出 main 函式，比較修補前後基本區塊與指令差異，說明邊界檢查是以什麼指令實作（實作題）。

### 4. 分級提示

提示一：編譯器會依優化等級重排指令、內聯函式或改變位址配置，因此相同原始碼編譯後二進位仍有差異；使用相同編譯器與參數編譯兩個版本可大幅減少誤差。

提示二：找出差異函式後，需比較修補前後的控制流，確認新增的檢查是否針對可被攻擊者控制的輸入，並嘗試在修補前版本構造輸入觸發異常，才能確認是真正漏洞。

提示三：若漏洞只在執行特定狀態下才會觸發，或修補改動在沒有符號表的二進位中難以對應函式，patch diffing 可能漏掉或標記錯誤，此時需回到原始碼或動態分析輔助判斷。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 不同優化等級或編譯器版本會改變指令選擇、基本區塊順序與位址配置，導致 diff 出大量無關差異；應使用相同編譯器、相同優化參數（如都用 -O0）編譯兩個版本，讓差異集中在實際修補內容。
2. 需比較兩版本的控制流圖，找出新增或刪除的基本區塊與條件跳躍；確認新增檢查的對象是否為受外部輸入控制的變數；並在修補前版本構造對應輸入驗證是否能觸發崩潰或異常行為。
3. 第一種：漏洞僅在特定執行狀態（如特定輸入組合）下觸發，靜態比較難以發現；第二種：修補沒有改動函式邏輯，只改變資料或設定，二進位層級幾乎無差異，patch diffing 難以偵測。
4. 編譯後用 objdump -d 分別產生 vuln.asm 與 patched.asm，再用 diff 比較，應在 main 函式附近看到 patched 版本多出對 size 與 0 比較、與 1024 比較的條件跳躍指令。
5. 在 radare2 中用 pd @ sym.main 可看到 vuln 版本直接進入迴圈，patched 版本在迴圈前多出 cmp 與 jle/jg 條件跳躍，對應 size <= 0 與 size > 1024 的邊界檢查。

</details>

### 完成前檢查清單

- 已理解 patch diffing 在二進位層級與原始碼層級的比較方式
- 已用 objdump 與 diff 比較自己編譯的兩個練習版本指令差異
- 已用 radare2 檢視兩個版本的 main 函式與基本區塊差異
- 作業 1-5 題皆已完成，且未複製其他人的答案
- 所有練習僅使用自己編譯的無害程式，未對商業軟體或他人系統進行未經授權的逆向比較


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：patch diffing 題。拆解切入：對齊修補前後函式，只看改動的檢查邏輯，被補上的那個條件就是漏洞位置。
配套練習在 ctf-labs 的 `r217/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R216](lesson16.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R218](lesson18.md)
