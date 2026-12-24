---
layout: page
title: "入門 2：路徑、萬用字元與找檔案（find/grep）"
---

### 1. 概念講解

路徑是告訴電腦「檔案或資料夾在哪裡」的地址。絕對路徑從根目錄 `/` 開始，不論你目前在哪裡都指向同一個位置，例如 `/home/使用者名稱/Documents`；相對路徑則從你目前所在的資料夾開始計算，例如 `Documents/report.txt` 代表「目前資料夾下的 Documents 裡的 report.txt」。特殊符號 `.` 代表目前資料夾，`..` 代表上一層資料夾，`~` 代表你的家目錄。

日常操作中，絕對路徑適合指向系統固定位置（如 `/etc` 與 `/var`），相對路徑適合在專案資料夾內快速切換。例如你在 `~/projects` 下，要存取同層的 `~/documents/note.txt`，可用相對路徑 `../documents/note.txt`，即「上一層再進 documents」。

萬用字元可一次比對多個檔名：`*` 代表任意數量字元，`?` 代表單一字元，`[abc]` 代表其中任一字元。例如 `*.txt` 比對所有副檔名為 .txt 的檔案，`photo?.jpg` 比對 photo1.jpg、photo2.jpg 但不比對 photo12.jpg，`[ab]*.log` 比對名稱以 a 或 b 開頭的 .log 檔案。

`find` 用來在資料夾樹中搜尋檔案，可依名稱、大小、類型過濾；`grep` 則用來在檔案內容中搜尋文字。兩者搭配可快速定位你要的資料，是 CTF 解題與日常維護的常用組合，例如在大量日誌中找出關鍵錯誤訊息。

日常使用場景舉例：你記得有一個設定檔裡寫過某個關鍵字，但不確定哪個檔案，可用 `grep -r "關鍵字" ~/設定資料夾` 快速定位；或是你要找三天前下載的檔案，可用 `find ~/Downloads -name "*.zip"` 列出所有壓縮檔。這些操作在圖形介面中需要多次點選，在終端機只要一行指令。

常見誤解：以為 `*` 只能用在 `rm`，其實幾乎所有指令都能用萬用字元；以為 `grep` 只能搜尋檔名，其實 `grep` 搜尋的是檔案「內容」。危險操作：`find` 搭配 `-delete` 或 `rm` 會直接刪除，萬用字元打錯（例如 `rm *.txt` 在錯資料夾執行）會一次刪除大量檔案，且無法從垃圾桶復原，執行前務必先只用 `ls` 或 `find` 列出會比對到哪些檔案再確認。

### 2. 指令與工具

繼續在 `~/linux-intro-practice` 中練習，先建立一些測試檔案：

1. 查看目前路徑與切換
   $ pwd
   /home/使用者名稱/linux-intro-practice
   $ cd ~
   $ pwd
   預期輸出：/home/使用者名稱，回到家目錄。
   $ cd ~/linux-intro-practice
   預期輸出：(無輸出)，表示已切換回練習資料夾。

2. 建立測試檔案
   $ touch report.txt notes.md image.png data1.log data2.log todo.txt
   $ ls
   預期輸出：data1.log  data2.log  image.png  notes.md  report.txt  todo.txt

3. 萬用字元比對
   $ ls *.txt
   預期輸出：report.txt  todo.txt，只顯示副檔名為 .txt 的檔案。
   $ ls data?.log
   預期輸出：data1.log  data2.log，? 代表一個字元。
   $ ls [rd]*
   預期輸出：report.txt  data1.log  data2.log，[rd] 代表名稱開頭為 r 或 d。

4. 用相對路徑與上一層
   $ cd ..
   $ pwd
   預期輸出：/home/使用者名稱，上一層即家目錄。
   $ ls linux-intro-practice/*.txt
   預期輸出：linux-intro-practice/report.txt  linux-intro-practice/todo.txt，用相對路徑存取子資料夾內容。

5. 用 find 找檔案
   $ find ~/linux-intro-practice -name "*.txt"
   /home/使用者名稱/linux-intro-practice/report.txt
   /home/使用者名稱/linux-intro-practice/todo.txt
   預期輸出：列出所有符合名稱的檔案完整路徑。
   $ find ~/linux-intro-practice -type f
   預期輸出：列出該資料夾下所有一般檔案（-type f 代表檔案，-type d 代表資料夾）。

6. 用 grep 搜尋檔案內容
   $ echo "flag{test123}" > secret.txt
   $ grep "flag" secret.txt
   預期輸出：flag{test123}，grep 顯示包含該關鍵字的整行。
   $ grep -n "flag" *.txt
   預期輸出：secret.txt:1:flag{test123}，-n 顯示行號並標示哪個檔案。

7. 用 find 找資料夾
   $ find ~/linux-intro-practice -type d
   預期輸出：列出該資料夾及所有子資料夾的完整路徑（-type d 代表資料夾）。

8. 用 grep 計算出現次數
   $ echo -e "apple\nbanana\napple" > fruits.txt
   $ grep -c "apple" fruits.txt
   預期輸出：2，-c 代表計算符合關鍵字的行數，不顯示內容。

### 3. 作業

1. 在 `~/linux-intro-practice` 建立子資料夾 `archives`，並在其中建立 `a.log`、`b.log`、`c.txt` 三個檔案，內容任意。
2. 用 `ls *.log` 列出目前資料夾所有 `.log` 檔案，再用 `ls archives/*.log` 列出子資料夾內的 `.log`，說明兩者輸出有什麼不同。
3. 用 `find` 在 `~/linux-intro-practice` 找出所有副檔名為 `.txt` 的檔案，並把完整路徑記下來。
4. 在 `c.txt` 寫入一行包含「password」的文字，再用 `grep -n "password" c.txt` 顯示該行及行號，記下輸出。
5. （概念）說明絕對路徑與相對路徑的差別，並舉例：當你在家目錄下，用哪種路徑能一次指向 `/etc/hostname`？

### 4. 分級提示

提示一：建立子資料夾用 `mkdir archives`，建立檔案用 `echo "內容" > 檔名`，建立多個可重複執行。
提示二：`find 路徑 -name "*.txt"` 會列出所有 .txt 檔案的完整路徑；`grep -n` 會同時顯示行號與檔名，方便定位。
提示三：絕對路徑從 `/` 開始，相對路徑從目前資料夾開始；從家目錄指向 `/etc/hostname` 只能用絕對路徑，因為它不在家目錄下。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. `mkdir archives`；`echo "log1" > archives/a.log` 等建立檔案，內容可任意。
2. `ls *.log` 只列出目前資料夾內的 .log；`ls archives/*.log` 列出 archives 子資料夾內的 .log，兩者路徑與檔案不同，前者不含子資料夾內容。
3. `find ~/linux-intro-practice -name "*.txt"` 輸出類似 `/home/使用者名稱/linux-intro-practice/c.txt` 等完整路徑，每行一個。
4. `grep -n "password" c.txt` 輸出 `c.txt:1:...password...`，顯示檔名、行號與該行內容。
5. 絕對路徑從根目錄 `/` 出發，位置固定；相對路徑從當前工作目錄出發，隨位置改變。從家目錄指向 `/etc/hostname` 必須用絕對路徑 `/etc/hostname`，因為該檔案不在家目錄之下，相對路徑無法一次到達。

</details>

### 完成前檢查清單

- 能分辨絕對路徑與相對路徑，並正確使用 `~`、`.` 與 `..`
- 練習過 `*`、`?`、`[]` 三種萬用字元比對檔案
- 能用 `find -name` 依副檔名找出檔案並列出完整路徑
- 能用 `grep -n` 在檔案內容中搜尋關鍵字並顯示行號
- 已完成所有作業並參閱參考作答自行檢查


---

[← 上一課：入門 1](lesson1.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 3 →](lesson3.html)
