# Unit 6：進階

## 課程說明

進階主題：Natas 後段關卡、PHP 特殊行為、反序列化漏洞、逆向入門（Ghidra、組合語言）、朋友加密 exe 挑戰。每課皆可在 Arch Linux 終端機上動手驗證，建議搭配對應關卡完成。

---

## 課表與概念（每課一句說明）

| 課 | 概念（一句說明） | 對應挑戰 | 完成 |
|----|------------------|----------|------|
| 1 | Natas 22-25 涉及 PHP 特殊行與語法細節（寬鬆比較、型別轉換、檔案包含） | Natas 22-25 | [ ] |
| 2 | 反序列化漏洞讓攻擊者透過偽造物件執行指令 | Natas 26-28 | [ ] |
| 3 | Natas 29-33 涉及 Perl / PHP 內部機制與特殊變數 | Natas 29-33 | [ ] |
| 4 | Ghidra 反組譯工具可將二進制檔還原為組合語言與擬似碼 | Ghidra / 組合語言 | [ ] |
| 5 | 朋友加密 exe 挑戰：分析並破解自訂加密的執行檔 | 朋友加密 exe | [ ] |

## 對應挑戰

- Natas 22-25：PHP 行為（寬鬆比較、型別陷阱、檔案包含）
- Natas 26-28：反序列化（物件注入、POPO 鏈）
- Natas 29-33：Perl / PHP 內部機制
- 逆向入門：Ghidra、組合語言基礎（接學校 C++）
- 朋友加密 exe 挑戰

---

## 課 1：Natas 22-25（PHP 行為）

### 1. 概念講解

PHP 是一種常見的伺服器端語言，但它有一些「太好心」的設計，容易讓攻擊者繞過檢查。最常見的是「寬鬆比較」（`==`），PHP 會自動把不同型別的值轉換成同一種再比較，結果可能出乎意料。例如字串 `"0e12345"` 在 PHP 會被當成科學記號的數字 `0`，和另一個也是 `0e...` 開頭的字串相等，即使兩個字串不一樣。這就讓攻擊者能找到「雜湊值碰撞」的機會，繞過登入檢查。

除了比較，PHP 的檔案包含（`include`、`require`）如果沒有嚴格檢查使用者輸入，攻擊者可能透過 `../../` 跳到其他資料夾讀取不該看的檔案，或是包含上傳的惡意檔案執行指令。這些都是 Natas 22-25 會考到的 PHP 特性。

### 2. 指令範例（Arch Linux）

安裝 PHP 指令列工具（若尚未安裝）：

```bash
sudo pacman -S php
```

測試寬鬆比較（`==` vs `===`）：

```bash
php -r "var_dump('0e12345' == '0e67890');"
php -r "var_dump('0e12345' === '0e67890');"
php -r "var_dump('abc' == 0);"
php -r "var_dump('abc' === 0);"
```

建立簡單 PHP 檔案並執行：

```bash
echo '<?php echo "hello"; ?>' > test.php
php test.php
```

使用 curl 對 Natas 發送 GET 請求（Natas 22 實際關卡請自行登入後操作，這裡僅示範指令）：

```bash
curl -u 'natas22:<你的 Natas 22 密碼>' 'http://natas22.natas.labs.overthewire.org/'
```

### 3. 講義後作業

**概念驗證題**

1. PHP 的 `==` 與 `===` 有什麼不同？
2. 為什麼 `"0e12345" == "0e67890"` 在 PHP 中會成立？
3. PHP 檔案包含（`include`、`require`）若沒檢查使用者輸入，可能發生什麼問題？
4. 在 Arch Linux 上，哪個指令可以執行 PHP 檔案？（需先安裝 `php` 套件）

**對應挑戰（Natas 22-25）**

- Natas 22：觀察 PHP 原始碼，找出寬鬆比較或型別陷阱。
- Natas 23：嘗試透過參數繞過 PHP 的檢查機制。
- Natas 24：檔案包含相關，嘗試讀取不該看的檔案。
- Natas 25：綜合 PHP 行為與其他 Web 概念的關卡。

### 4. 分級提示

**提示一**：觀察關卡原始碼中 PHP 的比較運算子，是否使用了 `==` 而非 `===`；留意雜湊值是否以 `0e` 開頭，以及輸入是否被直接帶入 `include` 或 `require`。

**提示二**：寬鬆比較會自動轉換型別，字串與數字比較時可能出現意外結果；檔案包含若可控，可嘗試路徑 traversal（`../`）或包含伺服器上已存在的檔案，但務必只在練習平台操作。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊 payload）</summary>

1. `==` 是寬鬆比較，會先自動轉換型別再比較；`===` 是嚴格比較，型別與值都必須相同才成立。
2. PHP 會將以 `0e` 開頭的字串解析為科學記號的數字 `0`，兩個都是 `0` 所以相等，即使後面數字不同。
3. 攻擊者可能透過 `../../` 跳到其他資料夾讀取敏感檔案，或包含上傳的惡意檔案在伺服器上執行。
4. `php`（需先以 `sudo pacman -S php` 安裝）。
</details>

### 5. 完成勾選框

- [ ] 課 1 Natas 22-25（PHP 行為）已完成

---

## 課 2：Natas 26-28（反序列化）

### 1. 概念講解

序列化（Serialization）是把物件轉成可儲存或傳輸的字串；反序列化（Deserialization）則是把字串還原成物件。PHP 的 `serialize()` 與 `unserialize()` 就是這組功能。問題在於，如果伺服器對從使用者傳來的序列化字串直接 `unserialize`，而沒有檢查內容，攻擊者就可以偽造一個物件，讓伺服器在還原時執行非預期的動作，甚至執行系統指令。

這就像快遞包裹：商家把貨物裝進盒子，貼上標籤，你拆開後就拿到貨物。但如果攻擊者能偽造標籤，寫著「拆開這個盒子時，順便把店門打開」，而倉庫人員不檢查就照做，店門就會被打開。序列化字串就是那個標籤，`unserialize` 就是那位倉庫人員，攻擊者偽造標籤就能讓伺服器做不該做的事。

Natas 26-28 會讓你練習找出反序列化漏洞，並嘗試構造能執行指令的物件（POPO 鏈，Property Oriented Programming）。

### 2. 指令範例（Arch Linux）

安裝 PHP（若尚未安裝）：

```bash
sudo pacman -S php
```

測試序列化與反序列化：

```bash
php -r '$obj = new stdClass(); $obj->name = "alice"; $s = serialize($obj); echo $s . "\n"; $obj2 = unserialize($s); var_dump($obj2);'
```

建立含 `__wakeup` 魔術方法的類別，觀察反序列化時自動觸發：

```bash
php -r '
class Demo {
    public $file = "test.txt";
    public function __wakeup() {
        echo "唤醒：讀取 " . $this->file . "\n";
    }
}
$s = serialize(new Demo());
unserialize($s);
'
```

使用 curl 對 Natas 發送帶 Cookie 的請求（Natas 26 實際關卡請自行登入後操作，這裡僅示範指令）：

```bash
curl -u 'natas26:<你的 Natas 26 密碼>' 'http://natas26.natas.labs.overthewire.org/index.php'
```

### 3. 講義後作業

**概念驗證題**

1. 序列化與反序列化分別是什麼？
2. PHP 中哪兩個函數負責序列化與反序列化？
3. 為什麼直接對使用者輸入的字串做 `unserialize` 很危險？
4. 在 Arch Linux 上，用 PHP 執行序列化測試的指令是什麼？

**對應挑戰（Natas 26-28）**

- Natas 26：觀察網頁中的序列化資料，嘗試修改後反序列化。
- Natas 27：較進階的反序列化，需構造特定物件屬性。
- Natas 28：綜合反序列化與其他 Web 概念的關卡。

### 4. 分級提示

**提示一**：觀察網頁回應或 Cookie 中是否有經過 `serialize` 格式的字串（例如 `O:8:"stdClass":1:{...}`），嘗試修改屬性值後再傳回伺服器，看行為是否改變。

**提示二**：反序列化漏洞的關鍵在於尋找類別中的魔術方法（如 `__wakeup`、`__destruct`），以及這些方法會使用哪些屬性。嘗試構造讓這些屬性指向你想讓伺服器存取的檔案或指令，但務必只在練習平台操作。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊 payload）</summary>

1. 序列化是把物件或資料結構轉成可儲存/傳輸的字串；反序列化是把字串還原成物件。
2. `serialize()` 與 `unserialize()`。
3. 攻擊者可以偽造序列化字串，讓伺服器在還原物件時執行非預期動作（例如讀取檔案、執行系統指令）。
4. `php -r '...'`（需先以 `sudo pacman -S php` 安裝）。
</details>

### 5. 完成勾選框

- [ ] 課 2 Natas 26-28（反序列化）已完成

---

## 課 3：Natas 29-33（Perl / PHP 內部）

### 1. 概念講解

Natas 29-33 進入較深層的語言內部機制。Perl 是一種文字處理能力很強的語言，常見於舊式 CGI 程式；它的正規表達式（Regular Expression）非常強大，但也容易有「貪婪匹配」或特殊字元被誤解釋的陷阱。PHP 則有一些內建變數與函數行為，例如 `$_GET`、`$_POST`、`$_REQUEST` 的優先順序，或是某些函數對特殊輸入的處理方式，攻擊者可以利用這些細節繞過防護。

這幾關較偏向「找細節」，建議多看關卡原始碼，留意語言特有的行為，不要只套用之前的 Web 攻擊套路。

### 2. 指令範例（Arch Linux）

安裝 Perl 與 PHP（若尚未安裝）：

```bash
sudo pacman -S perl php
```

測試 Perl 正規表達式匹配：

```bash
perl -e 'if ("abc123" =~ /(\d+)/) { print "找到數字: $1\n"; }'
```

測試 PHP `$_REQUEST` 優先順序（GET 與 POST 同名時）：

```bash
php -r '
$_GET["x"] = "get_value";
$_POST["x"] = "post_value";
echo $_REQUEST["x"] . "\n";
'
```

使用 curl 對 Natas 發送請求（Natas 29 實際關卡請自行登入後操作，這裡僅示範指令）：

```bash
curl -u 'natas29:<你的 Natas 29 密碼>' 'http://natas29.natas.labs.overthewire.org/index.php'
```

### 3. 講義後作業

**概念驗證題**

1. Perl 常見於哪類網頁程式（如 CGI）？
2. 正規表達式中的「貪婪匹配」是什麼意思？
3. PHP 中 `$_GET`、`$_POST`、`$_REQUEST` 有什麼關係與差別？
4. 在 Arch Linux 上，哪個指令可以執行 Perl 腳本？（需先安裝 `perl` 套件）

**對應挑戰（Natas 29-33）**

- Natas 29：觀察 Perl / PHP 內部行為，尋找繞過方法。
- Natas 30：較進階的語言內部機制關卡。
- Natas 31：繼續探索語言特有陷阱。
- Natas 32：綜合語言內部與 Web 概念的關卡。
- Natas 33：Natas 最後一關，綜合多種概念。

### 4. 分級提示

**提示一**：多閱讀關卡原始碼，留意 Perl 的正規表達式是否有貪婪匹配問題，或 PHP 的變數優先順序是否可被繞過；不要只用之前關卡的套路，這幾關偏向語言細節。

**提示二**：嘗試不同輸入格式觀察伺服器反應，例如特殊字元、編碼變體，或同時從 GET 與 POST 傳遞同名參數；但務必只在練習平台操作。

<details>
<summary>參考作答（點擊展開，不含 Natas 密碼與完整攻擊 payload）</summary>

1. Perl 常見於舊式 CGI 網頁程式，擅長文字處理與正規表達式。
2. 貪婪匹配是指正規表達式會盡可能多地匹配字元，可能導致匹配範圍過大，需要用非貪婪（懶惰）匹配來限制。
3. `$_GET` 來自 URL 參數，`$_POST` 來自表單提交，`$_REQUEST` 是兩者合併，優先順序依 `php.ini` 的 `request_order` 設定而定。
4. `perl`（需先以 `sudo pacman -S perl` 安裝）。
</details>

### 5. 完成勾選框

- [ ] 課 3 Natas 29-33（Perl / PHP 內部）已完成

---

## 課 4：Ghidra / 組合語言

### 1. 概念講解

逆向工程（Reverse Engineering）是把已編譯的二進制檔（如 `.exe`、ELF）還原成人類可讀的程式碼，以了解它做了什麼。Ghidra 是美國國家安全局（NSA）開發的免費反組譯工具，可以將機器碼還原為組合語言與擬似碼（Pseudocode）。組合語言是 CPU 直接執行的指令，每一行對應一個簡單操作，例如「把數字放進暫存器」、「比較兩個數」、「跳到另一行指令」。

這課接續學校 C++ 課程，建議先理解變數、迴圈、函數呼叫在組合語言中長怎樣，再用 Ghidra 實際分析簡單的二進制檔。

### 2. 指令範例（Arch Linux）

安裝 Ghidra（需 Java，若尚未安裝）：

```bash
sudo pacman -S ghidra
```

或從官網下載 ZIP 並解壓後執行：

```bash
./ghidraRun
```

使用 objdump 查看二進制檔的組合語言（僅示範，將 `./program` 換成實際檔案）：

```bash
objdump -d ./program | head -100
```

查看檔案類型：

```bash
file ./program
```

查看動態連結的函數：

```bash
ldd ./program
```

### 3. 講義後作業

**概念驗證題**

1. Ghidra 是什麼？它可以做什麼？
2. 組合語言與高級語言（如 C++）有什麼不同？
3. 反組譯（Disassembly）與反編譯（Decompilation）的差別是什麼？
4. 在 Arch Linux 上，哪個指令可以查看二進制檔的組合語言？（需先安裝 `binutils`）

**對應挑戰（Ghidra / 組合語言）**

- 用 Ghidra 開啟簡單的 C++ 編譯二進制檔，找出 main 函數。
- 辨識組合語言中的比較指令（如 `cmp`）與跳轉指令（如 `jmp`、`je`）。
- 嘗試將二進制檔反組譯為擬似碼，理解程式流程。

### 4. 分級提示

**提示一**：用 Ghidra 開啟二進制檔後，先找到 `main` 函數，觀察其中的 `cmp`（比較）與 `jmp`/`je`（條件跳轉）指令，這通常是程式做判斷的地方（例如檢查密碼是否正確）。

**提示二**：組合語言中的暫存器（如 `eax`、`rax`）用來暫存數值，`call` 指令用來呼叫函數。若卡住，可先從學校 C++ 課的簡單程式開始，編譯後用 Ghidra 開啟，對照原始碼與組合語言的差異。

<details>
<summary>參考作答（點擊展開，不含完整攻擊答案）</summary>

1. Ghidra 是 NSA 開發的免費反組譯工具，可將二進制檔還原為組合語言與擬似碼，協助逆向分析。
2. 組合語言對應 CPU 直接執行的指令，每一行操作簡單且與硬體密切相關；高級語言（如 C++）較接近人類閱讀，需編譯後才能執行。
3. 反組譯將機器碼轉成組合語言；反編譯則進一步轉成類似高級語言的擬似碼，較易讀但可能不完全準確。
4. `objdump -d`（需先以 `sudo pacman -S binutils` 安裝）。
</details>

### 5. 完成勾選框

- [ ] 課 4 Ghidra / 組合語言基礎已完成

---

## 課 5：朋友加密 exe 挑戰

### 1. 概念講解

這是一個實戰綜合挑戰：朋友提供一個自訂加密的 `.exe` 執行檔，目標是分析它的加密邏輯並破解出隱藏的訊息或密碼。這個 `.exe` 不是從網路上下載的惡意軟體，而是朋友自行編寫、只有你有權限分析的練習檔案。分析過程結合了前幾課的所有技能：觀察程式行為、用 Ghidra 反組譯、看組合語言邏輯、找出加密金鑰或解密函數。

重要原則：只能分析朋友授權你研究的 `.exe`，不得拿這些技術去攻擊他人軟體或散布惡意程式。

### 2. 指令範例（Arch Linux）

在 Arch Linux 上執行 Windows `.exe` 需 Wine（僅供分析授權檔案使用）：

```bash
sudo pacman -S wine
wine ./friend_encrypted.exe
```

檢查 `.exe` 的基本資訊（PE 檔案格式）：

```bash
file ./friend_encrypted.exe
```

用 strings 尋找可見字串（可能藏有提示）：

```bash
strings ./friend_encrypted.exe | head -50
```

用 Ghidra 開啟並分析（在 Windows 或 Wine 環境中執行 `.exe` 前，先用 Ghidra 靜態分析）：

```bash
./ghidraRun ./friend_encrypted.exe
```

### 3. 講義後作業

**概念驗證題**

1. 這個 `.exe` 從哪裡來？你有權限分析它嗎？
2. Ghidra 在分析 `.exe` 時能幫你做什麼？
3. `strings` 指令可以從二進制檔中找到什麼？
4. 在 Arch Linux 上，哪個指令可以執行 Windows `.exe`？（需先安裝 `wine`）

**對應挑戰（朋友加密 exe）**

- 用 `strings` 找出 `.exe` 中可見的字串提示。
- 用 Ghidra 找出加密函數，理解加密邏輯（例如 XOR、位移、替換）。
- 找出解密金鑰，並將加密訊息還原為原始內容。
- （僅限朋友授權的練習檔案，不得用於其他軟體）

### 4. 分級提示

**提示一**：先用 `strings` 看看 `.exe` 裡有沒有可見的字串，可能藏有關於加密方式或金鑰的提示；再用 Ghidra 找到 `main` 函數，觀察哪些指令在處理資料（例如 `xor`、`add`、`shl`）。

**提示二**：加密邏輯常見於迴圈中對每個位元組做運算，找出該迴圈的操作方式（例如是否與固定金鑰做 XOR），就能推算出解密方法；但務必只分析朋友授權的 `.exe`。

<details>
<summary>參考作答（點擊展開，不含完整攻擊答案）</summary>

1. 這個 `.exe` 是朋友自行編寫、授權你分析的練習檔案，不是網路上的惡意軟體。
2. Ghidra 可將 `.exe` 反組譯為組合語言與擬似碼，協助你理解程式內部邏輯與加密函數。
3. `strings` 可從二進制檔中擷取可見的文字字串，可能藏有提示、錯誤訊息或金鑰線索。
4. `wine`（需先以 `sudo pacman -S wine` 安裝）。
</details>

### 5. 完成勾選框

- [ ] 課 5 朋友加密 exe 挑戰已完成

---

## 進度勾選框

- [ ] 課 1：Natas 22-25（PHP 行為）
- [ ] 課 2：Natas 26-28（反序列化）
- [ ] 課 3：Natas 29-33（Perl / PHP 內部）
- [ ] 課 4：Ghidra / 組合語言基礎
- [ ] 課 5：朋友加密 exe 挑戰

## 參考資源

- [Natas (OverTheWire)](https://overthewire.org/wargames/natas/)
- [Ghidra (NSA)](https://ghidra-sre.org/)
- [PHP 官方文件](https://www.php.net/)
- [Perl 官方文件](https://www.perl.org/)
- Arch Linux Wiki：[PHP](https://wiki.archlinux.org/title/PHP)、[Wine](https://wiki.archlinux.org/title/Wine)

---
> 說明：本課程只寫概念與分級提示，不公開任何關卡密碼或完整攻擊答案，請自己破關。所有技術只能用在練習平台和自己有權限的系統上。
