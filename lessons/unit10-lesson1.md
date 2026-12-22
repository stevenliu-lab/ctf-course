---
layout: page
title: "Lesson 48：檔案鑑識入門（file、strings、exiftool、binwalk）"
---

### 1. 概念講解

檔案鑑識（file forensics）是檢視一個未知檔案，找出它到底是什麼、裡面藏了什麼資訊、有沒有被隱藏或竄改過。在 CTF 的 Forensics 類題目裡，你通常會拿到一個奇怪的檔案，沒有副檔名或副檔名被偽造，你的第一個任務就是搞清楚這個檔案的真實身份。最常用的工具就是 `file`，它不只看副檔名，而是檢查檔案開頭的「魔術數字」（magic number），判斷真正的檔案類型。

拿到檔案類型後，接下來常用 `strings` 把檔案中可讀的文字字串印出來，有時 flag 或關鍵線索就直接藏在字串裡，不需要深入分析。如果檔案是圖片或 PDF，可能藏有中繼資料（metadata），例如拍照時間、相機型號、GPS 座標，`exiftool` 可以把這些資訊讀出來。這些中繼資料有時會藏著旗標或解題線索。

若懷疑檔案裡還藏了其他檔案（例如一個圖片裡面其實壓縮了另一個 zip），就可以用 `binwalk` 掃描，尋找檔案裡嵌入的其他檔案簽章，並把它們提取出來。這就像在一個包裹裡又發現了更小的包裹。

這一課只教用自己的練習檔做檔案鑑識，不會教去檢查他人電腦上的私人檔案或查詢真實個資。所有練習檔都由你自己建立，範圍限於本機與 CTF 公開練習題。常見誤解是以為副檔名就是檔案真正的類型，其實副檔名可以隨便改，`file` 才比較可信；另一個誤解是以為看不到內容就沒資料，其實 `strings` 與 `binwalk` 常能發現隱藏資訊。

跟 CTF 的關係：Forensics 入門題幾乎都會從 `file`、`strings`、`exiftool`、`binwalk` 開始，這些是檔案鑑識的基本工具組，學會後能快速摸清未知檔案。

### 2. 指令與工具

安裝常用檔案鑑識工具（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S file binwalk exiftool
```

準備一個練習文字檔（practice.txt），內容是你自己編寫的訊息，不要用真實個資：

```text
This is a practice file for file forensics.
```

建立一個副檔名被偽造的練習檔：把 practice.txt 複製成 image.jpg（副檔名改成 .jpg，但內容仍是文字）：

```bash
cp practice.txt image.jpg
```

用 `file` 檢查 practice.txt 的真實類型：

```bash
file practice.txt
```

用 `file` 檢查 image.jpg，觀察它是否仍能識別出真正的文字檔案類型，而不只信任 .jpg 副檔名：

```bash
file image.jpg
```

用 `strings` 把 image.jpg（實際內容是文字）中可讀字串印出來：

```bash
strings image.jpg
```

準備一個練習圖片（practice.png），你可以自己用繪圖軟體建立一張簡單圖片，或從 CTF 練習平台下載公開練習圖片，不要用他人私人照片：

```bash
exiftool practice.png
```

觀察 exiftool 輸出的中繼資料，例如圖片尺寸、色彩類型等，理解什麼是檔案中繼資料。

建立一個包含其他檔案的壓縮檔（hide.zip），裡面放一個你自己編寫的訊息檔：

```bash
echo "hidden practice message" > hidden.txt
zip hide.zip hidden.txt
```

用 `binwalk` 掃描 hide.zip，觀察它偵測到什麼檔案類型：

```bash
binwalk hide.zip
```

這些練習都在自己的電腦上處理自己的練習檔，不涉及任何真實系統或他人私人檔案。

### 3. 作業

建立自己的練習檔，用 `file` 檢查類型，刻意改一個副檔名（例如把 .txt 改成 .png），再用 `file` 確認它仍能辨識真正類型，理解副檔名不可完全信任。

用 `strings` 掃描自己的練習檔，找出其中可讀字串，記錄發現的內容，不嘗試查詢他人真實檔案。

用 `exiftool` 檢視一張你自己建立的練習圖片，觀察其中的中繼資料項目，理解圖片可能藏有什麼資訊。

用 `zip` 壓縮一個你自己寫的訊息檔，再用 `binwalk` 掃描壓縮檔，觀察它偵測到的內嵌檔案類型，理解 binwalk 能找出檔案裡的檔案。

前往 picoCTF 找一個 Forensics 入門題目，只閱讀描述與下載附件，嘗試用 `file` 與 `strings` 初步觀察，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：檔案鑑識先用 `file` 判斷真正檔案類型（不只看副檔名），再用 `strings` 找可讀字串，`exiftool` 讀圖片或文件中繼資料，`binwalk` 掃描並提取檔案裡嵌入的其他檔案。

**提示二**：用 `file ./檔案` 看類型，`strings ./檔案` 印字串，`exiftool ./圖片` 看中繼資料，`binwalk ./壓縮檔` 掃描內嵌檔案，這些都是觀察工具，不會攻擊任何系統。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. `file` 會檢查檔案開頭的魔術數字來判斷真正類型，即使副檔名被改成 .jpg 也能識出它是文字檔，所以副檔名不可完全信任。
2. `strings` 會把檔案中可列印的文字字串印出來，有時 flag 或關鍵線索就直接藏在字串裡，不需要反組譯。
3. `binwalk` 掃描檔案內容尋找已知檔案簽章（例如 zip、png、pdf），可以發現一個檔案裡是否還藏了其他檔案，並可提取出來。
</details>

### 5. 完成勾選框

- [ ] Lesson 48 檔案鑑識入門（file、strings、exiftool、binwalk）已完成

---

[← 上一課：Lesson 47 對稱加密與模式弱點（AES、ECB 洩漏、padding oracle 概念）](unit9-lesson5.html) | [回課程目錄](../index.html) | [下一課：Lesson 49 圖片隱寫（LSB、steghide、zsteg） →](unit10-lesson2.html)
