---
layout: page
title: "Lesson 32：ELF / PE 檔案結構（file、strings、objdump）"
---


### 1. 概念講解

執行檔不是隨便亂寫的二進位檔，而是依照固定格式排列的資料，讓作業系統知道該怎麼載入、哪些地方是程式碼、哪些地方是資料、程式從哪裡開始執行。Linux 常用的格式叫 ELF（Executable and Linkable Format），Windows 常用的格式叫 PE（Portable Executable）。兩者都是「執行檔」，但內部結構不同，就像同樣都是書本，一本是繩裝線裝，一本是膠裝，封面與目錄的位置都不一樣。生活例子就像貨櫃：ELF 是標準貨櫃，Windows 開啓時會先看貨櫃門上的標籤（PE header）才決定怎麼卸貨；Linux 則看 ELF 標頭。

ELF 檔案從頭到尾大概分為幾個重要區塊：開頭是 ELF Header（紀錄這是 32 位元還是 64 位元、哪種 CPU、程式入口在哪），接著是 Section Header Table（像目錄，記錄各個區段在檔案裡的位置）。常見區段有 `.text`（放編譯後的機器碼，CPU 執行的主體）、`.data`（放已初始化的全域變數）、`.rodata`（放唯讀資料，像字串常數）、`.bss`（放未初始化的全域變數）。PE 檔案則有 DOS Stub、PE Header、Section Table，常見區段有 `.text`（程式碼）、`.data`（資料）、`.rsrc`（資源，像圖示、對話框）、`.reloc`（重置資訊）。兩者差別在於標頭結構、入口點定義、區段命名與載入方式，所以 Linux 執行檔不能直接在 Windows 跑，Windows exe 也不能直接在 Linux 跑。

在逆向分析時，我們通常不會直接開二進位檔亂看，而是先用幾個簡單工具「摸底」。`file` 指令會根據檔案開頭的 magic number 告訴你這是什麼檔案（ELF 64 位元、PE32+ 等等），這是第一步確認目標。`strings` 指令會把檔案中所有可列印的 ASCII 字串抓出來，例如錯誤訊息、URL、版本資訊、提示文字等，這些字串常常直接洩漏程式的用途或關鍵邏輯，例如印出「錯誤的密碼」或連線到某個伺服器的網址。`readelf` 能查看 ELF 的詳細標頭、區段與符號表，`objdump -d` 則能把機器碼反組譯成組合語言，讓你逐條看指令。這些工具不需要安裝複雜的反組譯軟體，Arch Linux 的 binutils 套件就內建，是靜態分析的起點。

為什麼 `strings` 能先摸底？因為程式裡幾乎一定會用到字串：提示使用者輸入、顯示錯誤訊息、印出版本號、連線伺服器的網址、甚至隱藏的 flag 格式。這些字串會以明碼形式存在檔案裡（通常在 `.rodata` 或 PE 的 `.rdata` 區段），`strings` 把它們全部列出來，分析者不需要看組合語言就能猜到程式在做什麼，例如看到 `http://` 就知道有網路連線，看到 `Wrong password` 就知道附近有密碼比對邏輯。這是逆向分析最便宜、最快速的第一步，建議在開啓 Ghidra 或 IDA 之前先跑一次 `strings`。

### 2. 指令範例（Arch Linux）

檢查目前 CPU 架構與 binutils 工具是否已安裝：

```bash
uname -m
which file strings readelf objdump
```

準備一個包含字串、錯誤訊息與網址的小 C 程式，讓我們後續用 `file`、`strings` 與 `objdump` 檢查：

```c
#include <stdio.h>
#include <string.h>

#define SECRET_URL "http://example.com/check"
#define WRONG_MSG  "錯誤的輸入，請再試一次。"
#define RIGHT_MSG  "正確！歡迎進入系統。"

int check_password(const char *input) {
    if (strcmp(input, "ctf{practice}") == 0) {
        printf("%s\n", RIGHT_MSG);
        return 1;
    }
    printf("%s\n", WRONG_MSG);
    return 0;
}

int main(void) {
    char buf[64];
    printf("請輸入密碼：");
    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        return 1;
    }
    buf[strcspn(buf, "\n")] = '\0';
    return check_password(buf) == 1 ? 0 : 1;
}
```

用 gcc 編譯成 Linux ELF 執行檔（加上 `-g` 方便除錯，`-o` 指定輸出檔名）：

```bash
gcc -g -o crackme_demo crackme_demo.c
```

用 `file` 確認檔案類型與架構，這是靜態分析的第一步：

```bash
file crackme_demo
```

用 `strings` 把檔案中所有可列印字串抓出來，尋找 URL、錯誤訊息與提示文字：

```bash
strings crackme_demo
```

只顯示長度大於等於 6 的字串，減少雜訊：

```bash
strings -n 6 crackme_demo
```

用 `readelf` 查看 ELF 檔案的標頭資訊（入口點、架構、區段數量）：

```bash
readelf -h crackme_demo
```

用 `readelf` 查看各區段（Section）與它們在檔案中的位置，找出 `.text`、`.rodata` 與 `.data`：

```bash
readelf -S crackme_demo
```

用 `objdump -d` 反組譯執行檔，只看 `main` 函數的組合語言（Intel 語法較易閱讀）：

```bash
objdump -d -M intel crackme_demo | grep -A 60 '<main>:'
```

用 `objdump -d` 反組譯並只看 `check_password` 函數，找出字串比較與條件跳轉：

```bash
objdump -d -M intel crackme_demo | grep -A 60 '<check_password>:'
```

### 3. 講義後作業

**概念驗證題**

1. ELF 與 PE 分別是什麼格式？它們最大的差別在於什麼？請用一句話說明。
2. `file` 指令是怎麼知道一個檔案是 ELF 執行檔？請說明 magic number 的概念。
3. `strings` 為什麼能在不看組合語言的情況下幫助分析？請舉兩個常見能從字串推斷的程式行為。

**對應練習**

- 編譯上方 `crackme_demo.c`，分別用 `file`、`strings -n 6`、`readelf -h`、`readelf -S` 與 `objdump -d -M intel` 檢查，記錄每個工具分別告訴你了什麼資訊。
- 在 `strings` 輸出中找出疑似與密碼比對或錯誤提示相關的字串，再用 `objdump -d` 找到這些字串在組合語言中被哪個函數引用，嘗試標註出比對邏輯所在；僅記錄分析方法，不嘗試破解或公開密碼。
- 在 crackmes.one 找一個難度標記為「Very Easy」的 ELF crackme，只使用 `file`、`strings` 與 `objdump -d` 靜態觀察，嘗試找出主迴圈、錯誤訊息與比對邏輯所在；僅記錄分析方法，不尋找或公開完整密碼。

### 4. 分級提示

**提示一**：`file` 會根據檔案開頭的幾個位元組（magic number）判斷檔案類型，ELF 檔案開頭通常是 `\x7fELF`；`readelf -h` 能看到入口點與架構，`readelf -S` 能看到各區段名稱與位置。

**提示二**：`strings` 把檔案中所有連續可列印的 ASCII 字元抓出來，程式裡的錯誤訊息、URL 與提示文字通常都會出現；看到可疑字串後，再用 `objdump -d` 找到該字串在組合語言中被哪條 `lea` 或 `mov` 指令載入，就能定位到相關函數。

<details>
<summary>參考作答（點擊展開，不含完整 crackme 密碼）</summary>

1. ELF 是 Linux 常用的執行檔格式，PE 是 Windows 常用的執行檔格式；最大差別在於標頭結構、區段定義與作業系統載入方式不同，所以兩者不能直接互相執行。
2. `file` 會讀取檔案開頭的幾個位元組（magic number）並比對已知檔案型別資料庫，例如 ELF 檔案開頭是 `\x7fELF`，PE 檔案開頭是 `MZ`。
3. 程式幾乎一定會用到字串（錯誤訊息、提示文字、URL、版本號），這些字串以明碼存在檔案中；從字串可以推測程式是否有網路連線、是否有密碼比對、以及使用者介面會顯示什麼內容。
</details>

### 5. 完成勾選框

- [ ] Lesson 32 ELF / PE 檔案結構（file、strings、objdump）已完成

---



[← 上一課：Lesson 31 組合語言入門](unit7-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 33 Ghidra 靜態分析 →](unit7-lesson4.html)
