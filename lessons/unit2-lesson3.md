---
layout: page
title: "Lesson 8：文字處理與編碼（Bandit 7-13）"
---


### 1. 概念講解

文字處理與編碼，簡單來說就是「把檔案裡的文字找出來、整理出來、還原成人類看得懂的樣子」。
就像整理雜貨清單：你有一張長長的收據，想找出所有買過「牛奶」的項目，那就像用 `grep` 篩選含關鍵字的列；
想把清單依字母順序排好，就像用 `sort` 排序；想找出重複買了兩次以上的項目，就像先排序再用 `uniq -d` 找重複。
在 CTF 中，這些指令非常常用，因為出題者常會把密碼或線索藏在雜訊很多的檔案裡，或者用編碼方式隱藏。
`strings` 能從二進位檔案（像是編譯過的程式）裡撈出可讀的文字片段，有點像從廢鐵堆裡撿出還能用的零件。
`base64` 與 `ROT13` 則是常見的簡單編碼，把文字「變裝」成看起來不像人話的樣子，解碼後就能還原原始內容，就像拆開禮物包裝紙看到裡面的禮物。
壓縮檔則像包裹，`zcat`、`bzcat`、`tar` 可以拆開層層包裹查看內容，多層壓縮就要一層一層拆。
常見誤以為 `uniq` 能直接找出所有重複列，但事實上 `uniq` 只能處理「連續」重複的列，也就是相同內容必須緊鄰才會被去除，
所以必須先用 `sort` 把相同的內容排到一起，再搭配 `uniq` 才有效。
另一個誤解是以為 `base64` 是加密，其實它只是編碼（encoding），沒有金鑰任何人都能解碼，類似摩斯碼而不是密碼，
所以不應該把它當成保護秘密的工具。
跟 CTF 的關係：Bandit 7-13 關卡就是專門練習這些文字處理與編碼技巧，這些也是進階逆向與滲透測試的基礎。
你會遇到藏在二進位檔的密碼、base64 編碼的訊息、ROT13 加密的提示，以及多層壓縮的檔案，不熟練這些指令就很難找到下一關的線索。
熟練這些指令，就能快速從雜訊中撈出關鍵線索，這也是滲透測試與逆向工程的基礎能力，學會後能更快地分析未知檔案。
生活上也能用到，例如從大量的系統記錄檔中找出錯誤訊息，或整理重複的帳號資料，都能用同樣的邏輯處理。
總之，文字處理與編碼就是把「看不懂或雜亂的資料」整理成「能看懂且有用的資訊」，是 CTF 選手必備的第一步技能。

### 2. 指令範例（Arch Linux）

在 `data.txt` 中找出所有包含「password」關鍵字的列並顯示出來：

```bash
grep "password" data.txt
```

先將 `data.txt` 的內容排序，再去除連續重複的列，只保留一份：

```bash
sort data.txt | uniq
```

先排序後只印出重複出現的列（出現兩次以上的內容）：

```bash
sort data.txt | uniq -d
```

從二進位檔案 `binaryfile` 中撈出可讀的文字片段，適合摸底檢查隱藏字串：

```bash
strings binaryfile
```

將 base64 編碼的字串解碼回原始內容：

```bash
echo "cGFzc3dvcmQ=" | base64 -d
```

使用 `tr` 做 ROT13 字母位移，將編碼後的文字還原：

```bash
echo "cvpbPGS" | tr 'A-Za-z' 'N-ZA-Mn-za-m'
```

查看 gzip 壓縮檔 `compressed.gz` 內容而不需要先解壓縮到檔案：

```bash
zcat compressed.gz
```

列出 tar 封裝檔 `archive.tar` 中的所有檔案內容：

```bash
tar -xvf archive.tar
```

### 3. 作業與挑戰

#### 概念驗證題

Q1. 想找出檔案中出現兩次以上的「重複列」，應該用什麼？
A. `grep | sort`　B. `sort | uniq`　C. `sort | uniq -d`　D. `uniq | sort`

Q2. `base64 -d` 的作用是什麼？

#### Bandit 關卡挑戰

完成 Bandit 7 到 Bandit 13，練習 grep/sort/uniq/strings/base64/ROT13 處理文字，並解開多層壓縮。

> 延後註記：某些 Bandit 關卡先不用做，等 Lesson 9 再做。

### 4. 分級提示與參考作答

**提示一：** `uniq` 只能處理「連續」重複，要先 `sort` 再 `uniq`；找重複列加 `-d`。

**提示二：** `base64 -d` 是解碼還原；`strings` 可從二進位檔撈出可讀文字；ROT13 可用 `tr` 做字母位移。

<details><summary>參考作答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：C。`sort | uniq -d` 先排序，再只印出重複出現的列。
Q2 答案：將 base64 編碼的文字解碼回原始內容。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，嘗試將可疑檔案經過 `strings`、`base64 -d`、`tr` 處理，或用 `zcat` / `tar` 解開壓縮再檢查。
</details>

### 5. 完成勾選框

- [ ] 理解 `grep`、`sort`、`uniq` 等文字處理指令的用途
- [ ] 能使用 `strings` 從二進位檔撈出可讀文字
- [ ] 能使用 `base64 -d` 與 `tr` 解碼常見編碼內容
- [ ] 能使用 `zcat`、`tar` 查看壓縮檔內容
- [ ] 完成 Bandit 7 到 Bandit 13（部分關卡先不用做，等 Lesson 9 再做）

---

[← 上一課：Lesson 7 尋找檔案與判斷類型](unit2-lesson2.html) | [回課程目錄](../index.html) | [下一課：Lesson 9 SSH 金鑰與網路基礎 →](unit2-lesson4.html)
