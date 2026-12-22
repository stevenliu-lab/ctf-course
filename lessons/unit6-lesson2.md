---
layout: page
title: "Lesson 28：Natas 26-28（反序列化）"
---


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

[← 上一課：Lesson 27 Natas 22-25（PHP 行為）](unit6-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 29 Natas 29-33（Perl / PHP 內部） →](unit6-lesson3.html)
