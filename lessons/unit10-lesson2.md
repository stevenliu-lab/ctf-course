---
layout: page
title: "Lesson 49：圖片隱寫（LSB、steghide、zsteg）"
---

### 1. 概念講解

圖片隱寫（image steganography）是把秘密資訊藏進圖片裡，外表看起來圖片沒有任何異常，只有知道方法的人才能取出隱藏的資料。這跟加密不同：加密是把內容鎖起來讓人看不懂，隱寫是要讓別人根本發現不了有秘密存在。最常見的隱寫方法是 LSB（Least Significant Bit，最低位元），也就是把圖片每個像素的顏色數值最低一位元稍微改變，用來藏一個位元的秘密資料。人類眼睛幾乎察覺不到這麼微小的顏色差異，但電腦可以把這些最低位元攢起來還原成隱藏的訊息。

steghide 是一個常見的隱寫工具，可以把資料藏進圖片或音訊檔，並可選擇設定一個密碼保護；沒有密碼就無法取出資料。zsteg 則是專門分析 PNG 與 BMP 圖片的工具，能自動偵測各種隱藏資料的位元層（不只最低位元，還包含其他位元）並嘗試解讀，常用來快速掃描圖片有沒有藏東西。

這一課只教用自己的練習圖片做隱寫與解隱寫練習，不會教去檢查他人私人照片或查詢真實個資。所有練習圖片都由你自己建立，範圍限於本機與 CTF 公開練習題。常見誤解是以為圖片看起來正常就沒問題，其實資料可能藏在肉眼看不見的位元裡；另一個誤解是以為所有圖片隱寫都需要密碼，其實很多 CTF 題目不設密碼，直接用工具就能取出隱藏資料。

跟 CTF 的關係：Forensics 與 Misc 題目常出現一張圖片，旗標藏在圖片的位元裡，你需要用 steghide 或 zsteg 把隱藏資料取出。這一課會讓你認得圖片隱寫的工具與基本流程。

### 2. 指令與工具

安裝隱寫工具（Arch Linux 為例，其他發行版請用對應套件管理員）：

```bash
sudo pacman -S steghide zsteg
```

zsteg 是 Ruby 撰寫的工具，若系統沒內建 ruby，需先安裝：

```bash
sudo pacman -S ruby
```

準備一個練習圖片（practice.png），你可以自己用繪圖軟體建立一張簡單圖片（例如填滿一種顏色），不要用他人私人照片：

```bash
# 建立練習圖片範例（若有 imagemagick 可用 convert 產生一張簡單圖片）
convert -size 200x200 xc:blue practice.png
```

準備一個要藏進圖片的訊息檔（secret.txt），內容是你自己編寫的訊息，不要用真實個資：

```text
This is a hidden practice message.
```

用 steghide 把 secret.txt 藏進 practice.png，產出 stego.png（steghide 會要求你設定一個練習密碼，請自行設定並記住，這只是練習用）：

```bash
steghide embed -cf practice.png -ef secret.txt -sf stego.png
```

用 steghide 從 stego.png 取出隱藏資料，輸入剛才設定的密碼，應該能還原 secret.txt：

```bash
steghide extract -sf stego.png
```

若不想設定密碼，也可用 `-p` 參數指定空密碼（僅供練習，不建議用於真實敏感資料）：

```bash
steghide embed -cf practice.png -ef secret.txt -sf stego_nopass.png -p ""
```

```bash
steghide extract -sf stego_nopass.png
```

用 zsteg 掃描 stego.png，觀察它是否偵測到隱藏資料並嘗試解讀：

```bash
zsteg -a stego.png
```

用 zsteg 掃描原始的 practice.png，確認沒有隱藏資料時 zsteg 的輸出應該較少或無明顯可疑資料：

```bash
zsteg -a practice.png
```

這些練習都在自己的電腦上處理自己的練習圖片與訊息，不涉及任何他人私人照片或真實系統。

### 3. 作業

建立自己的練習圖片（practice.png），建立一個你自己寫的訊息檔（secret.txt）。

用 steghide 把 secret.txt 藏進 practice.png，設定一個你自己記得的練習密碼，產出含隱藏資料的圖片。

用 steghide 從含隱藏資料的圖片取出訊息，輸入密碼，確認還原後的內容與原始 secret.txt 相同。

用 zsteg 掃描含隱藏資料的圖片，觀察 zsteg 是否能偵測到隱藏資料，比較有無密碼保護時的差異。

用 zsteg 掃描原始圖片，確認沒有隱藏資料時的輸出，理解正常圖片與藏資料圖片的差異。

前往 picoCTF 找一個與圖片隱寫相關的 Forensics 或 Misc 入門題目，只閱讀描述與下載附件圖片，嘗試用 zsteg 或 steghide 掃描，不直接取得 flag 並公開。

### 4. 分級提示

**提示一**：圖片隱寫把資料藏在圖片位元裡，外表看起來正常；LSB 是最常見方法，steghide 可藏資料並選擇設密碼，zsteg 可自動掃描 PNG/BMP 圖片的各個位元層嘗試解讀隱藏資料。

**提示二**：用 `steghide embed -cf 圖片 -ef 訊息 -sf 輸出圖片` 藏資料，`steghide extract -sf 圖片` 取出；用 `zsteg -a 圖片` 自動掃描隱藏資料，這些都是觀察工具，不會攻擊任何系統。

<details>
<summary>參考作答（點擊展開，不含任何挑戰答案或 flag）</summary>

1. LSB 把每個像素顏色數值的最低一位元稍微改變來藏資料，人類幾乎察覺不到顏色差異，電腦可把這些位元攢起來還原秘密訊息。
2. steghide 可選擇設定密碼，沒有正確密碼就無法取出隱藏資料；zsteg 則不一定需要密碼，會自動嘗試各種位元層解讀，適合快速掃描。
3. 圖片隱寫練習只能用自己建立的練習圖片，不得檢查他人私人照片或查詢真實個資，範圍限於本機與 CTF 公開練習題。
</details>

### 5. 完成勾選框

- [ ] Lesson 49 圖片隱寫（LSB、steghide、zsteg）已完成

---

[← 上一課：Lesson 48 檔案鑑識入門（file、strings、exiftool、binwalk）](unit10-lesson1.html) | [回課程目錄](../index.html) | [下一課：Lesson 50 封包分析（Wireshark、tshark、追蹤串流） →](unit10-lesson3.html)
