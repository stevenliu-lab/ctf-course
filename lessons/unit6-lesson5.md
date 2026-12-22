---
layout: page
title: "Lesson 31：朋友加密 exe 挑戰"
---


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


## 參考資源

- [Natas (OverTheWire)](https://overthewire.org/wargames/natas/)
- [Ghidra (NSA)](https://ghidra-sre.org/)
- [PHP 官方文件](https://www.php.net/)
- [Perl 官方文件](https://www.perl.org/)
- Arch Linux Wiki：[PHP](https://wiki.archlinux.org/title/PHP)、[Wine](https://wiki.archlinux.org/title/Wine)

---
> 說明：本課程只寫概念與分級提示，不公開任何關卡密碼或完整攻擊答案，請自己破關。所有技術只能用在練習平台和自己有權限的系統上。

[← 上一課：Lesson 30 Ghidra / 組合語言](unit6-lesson4.html) | [回課程目錄](../index.html) | [下一課：Lesson 32 程式怎麼跑的 →](unit7-lesson1.html)
