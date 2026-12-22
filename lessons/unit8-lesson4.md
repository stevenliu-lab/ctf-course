---
layout: page
title: "Lesson 40：保護機制（canary、NX、PIE、ASLR、RELRO）"
---

### 1. 概念講解

前幾課我們練習在沒有保護的程式上做緩衝區溢位，但真實世界或較難的 CTF 題目，編譯器與作業系統會開啟各種保護機制，讓攻擊變困難。這一課介紹五種常見保護：canary、NX、PIE、ASLR、RELRO。你不需要全部精通，只要知道它們各自擋什麼、CTF 題目常怎麼繞過即可。

Canary（堆疊守護值）像是一個守門員。編譯器會在區域變數與返回位置之間放一個隨機值（canary），函式結束前先檢查 canary 還是不是原本那個值；如果緩衝區溢位蓋過了 canary，程式就會偵測到並直接終止，不會讓攻擊者蓋掉返回位置。繞過 canary 的方法通常是先洩漏出 canary 的值，再把它原樣寫回去，這需要配合其他漏洞（如格式字串漏洞），後面會講。

NX（Non-Executable，不可執行）讓記憶體中的某些區域（例如堆疊）只能放資料不能執行程式碼。這樣即使你把 shellcode（攻擊程式碼）寫進堆疊，程式跳過去執行也會被作業系統阻止。這就是為什麼後來出現了 ROP（不用新寫程式碼，只重複利用程式已有的片段），後一課會介紹。

PIE（Position-Independent Executable，位址獨立執行檔）讓執行檔每次執行都載入到不同的記憶體位址，所以函式位址不固定。沒有 PIE 時，win 函式位址永遠是同一個；開啟 PIE 後，位址會變，攻擊者必須先洩漏某個位址來算出基礎位址，再推算目標函式位址。

ASLR（Address Space Layout Randomization，位址配置隨機化）是作業系統層面的保護，讓堆疊、函式庫（libc）等的載入位址每次都隨機化，使得攻擊者難以預先知道重要程式碼在記憶體哪裡。

RELRO（Relocation Read-Only，重設定為唯讀）讓程式啟動後，某些記憶體區域（例如全域偏移表 GOT）變成唯讀，防止攻擊者透過修改 GOT 項來劫持函式呼叫。Full RELRO 比 Partial RELRO 保護更強。

這一課只講概念與如何檢查這些保護是否開啟，不會教繞過真實系統的保護。練習用自己的程式，用 `checksec` 或 `file`/`readelf` 觀察保護狀態，全部在本機進行。跟 CTF 的關係：幾乎所有 Pwn 題目都會開啟一些保護，題目難度通常取決於開了哪些保護，理解它們能幫你選對解法。

### 2. 指令與工具

安裝 checksec（pwntools 常用的保護檢查工具，Arch Linux 可透過 pip 安裝 pwntools 後使用其中的工具，或安裝 pwntools）：

```bash
pip3 install pwntools
```

準備同一份 C 原始碼，分別編譯兩個版本：一個不開保護（方便練習），一個開啟常見保護（觀察差異）：

```c
#include <stdio.h>
#include <string.h>

int main() {
    char buf[32];
    printf("輸入：");
    fgets(buf, 64, stdin);
    printf("你輸入了：%s\n", buf);
    return 0;
}
```

不加保護編譯（prot_none.c）：

```bash
gcc -o prot_none prot_none.c -fno-stack-protector -no-pie -z execstack
```

開啟預設保護編譯（prot_default.c，編譯器會自動加 canary 與 PIE 等）：

```bash
gcc -o prot_default prot_default.c
```

用 `checksec` 查看 prot_none 的保護狀態，預期會顯示 canary、NX、PIE 等為關閉或不啟用：

```bash
checksec --file=./prot_none
```

用 `checksec` 查看 prot_default 的保護狀態，預期會顯示 canary、NX、PIE 為開啟：

```bash
checksec --file=./prot_default
```

用 `readelf` 查看執行檔的區段權限，確認堆疊區是否可執行（NX 開啟時堆疊不應可執行）：

```bash
readelf -l ./prot_default | grep -A 1 GNU_STACK
```

這些操作都在自己的電腦上觀察自己的編譯結果，不修改任何真實系統。

### 3. 作業

編譯同一份原始碼的兩個版本（不加保護與預設保護），用 `checksec` 分別檢查，比較 canary、NX、PIE 的開關狀態，記錄差異。

用 `readelf -l` 觀察 GNU_STACK 區段的權限（RWE），理解 NX 開啟後堆疊為何不可執行。

用 `file` 觀察執行檔是否為「pie executable」，理解 PIE 是否開啟。

將同一個不加保護的程式在本機執行多次，用 gdb 觀察 main 函式位址是否固定，體感什麼是沒有 ASLR/PIE 的固定位址（這部分只在本機自己的程式觀察）。

前往 picoCTF 找一個 Pwn 題目，只閱讀題目描述，看題目是否提到 canary、NX、PIE 等保護，不取得 flag 或攻擊伺服器。

### 4. 分級提示

**提示一**：五種保護分別擋不同的攻擊手法，canary 擋直接蓋返回位置、NX 擋在堆疊執行新程式碼、PIE 與 ASLR 讓位址不固定、RELRO 擋修改 GOT；理解它們各自擋什麼就能選對解題方向。

**提示二**：安裝 pwntools 後可用 `checksec --file=./執行檔` 快速查看 canary、NX、PIE、RELRO 等開關；用 `readelf -l ./執行檔 | grep GNU_STACK` 查堆疊權限；用 `file` 查是否為 PIE。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. Canary 放在區域變數與返回位置之間，溢位會先蓋掉 canary，函式結束前檢查不對就終止程式，防止返回位置被竄改。
2. NX 讓堆疊區標示為不可執行，即使攻擊者把 shellcode 寫進堆疊，跳過去執行也會被作業系統阻止，這促使出現不用新寫程式碼的 ROP 技巧。
3. PIE 是執行檔本身位址隨機化，ASLR 則是作業系統把堆疊、函式庫等載入位址隨機化，兩者都讓攻擊者無法預先知道重要位址，必須先洩漏資訊再計算。
</details>

### 5. 完成勾選框

- [ ] Lesson 40 保護機制（canary、NX、PIE、ASLR、RELRO）已完成

---

[← 上一課：Lesson 39 Buffer overflow 入門（ret2win 實作）](unit8-lesson3.html) | [回課程目錄](../index.html) | [下一課：Lesson 41 Format string 漏洞（%x 洩漏、%n 寫入） →](unit8-lesson5.html)
