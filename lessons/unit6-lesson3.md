---
layout: page
title: "Lesson 29：Natas 29-33（Perl / PHP 內部）"
---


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

[← 上一課：Lesson 28 Natas 26-28（反序列化）](unit6-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 30 Ghidra / 組合語言 →](unit6-lesson4.html)
