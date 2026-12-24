---
layout: page
title: "入門 5：套件管理 pacman（裝、刪、更新、查）"
---

### 1. 概念講解

套件管理員是幫你安裝、更新、刪除軟體的工具，Arch Linux 使用的套件管理員叫做 pacman。你不需要到網頁下載安裝檔再點下一步，pacman 會從官方伺服器抓取已編譯好的套件，自動處理相依套件（該軟體需要哪些其他套件才能運作），讓安裝軟體變成一條指令。

什麼是「套件」與「資料庫」？套件是一個已編譯好的軟體與其檔案的打包集合，pacman 把套件資訊儲存在本地資料庫（/var/lib/pacman），安裝前先同步遠端資料庫，比對本地版本，決定要下載什麼。相依套件是軟體運作所需的其他套件，例如瀏覽器可能需要特定的程式庫，pacman 會一併安裝，避免「缺少元件」導致軟體無法啟動。

為什麼需要套件管理員？手動下載安裝很難追蹤相依關係，容易裝錯版本或遺失檔案，卸載也乾淨不徹底。pacman 會紀錄每個檔案來自哪個套件，刪除時能連帶清理，更新時能一次檢查所有軟體是否有新版本。

日常什麼時候會用到？安裝開發工具、編輯器、瀏覽器、驅動程式；定期更新系統修補安全漏洞；刪除不再使用的軟體釋出空間；查詢某個指令是由哪個套件提供。常見誤解以為「安裝軟體就要去官網下載 .deb/.rpm」，在 Arch 上應優先用 pacman，官網安裝只作為最後選擇。另一個誤解以為「每天都要更新」，Arch 是滾動更新發行版，建議定期更新但不必每天，更新前閱讀 Arch 首頁公告，避免碰到需要手動介入的重大變更。

危險操作要特別小心。pacman 大多數操作需要 sudo，因為要改動系統目錄。不要執行 pacman -Sy（只同步資料庫不升級），這會造成「部分升級」，導致相依套件版本不一致、系統無法啟動，應該永遠用 pacman -Syu 一併升級所有套件。刪除套件時，pacman -Rscn 會連帶刪除依賴該套件的其他軟體，可能誤刪重要系統元件，建議先用 pacman -Rsn 只刪該套件與未被其他套件用到的依賴，多確認再執行。

### 2. 指令與工具

所有 pacman 操作需要 sudo，執行後會詢問密碼（輸入時不會顯示星號，直接打完按 Enter）。

先同步套件資料庫並升級整個系統：

sudo pacman -Syu

預期輸出：顯示要下載與升級的套件清單，詢問「要繼續嗎？[Y/n]」，輸入 Y 按 Enter，進度條顯示下載與安裝，完成後回到提示符號。

搜尋一個套件（不需要 sudo）：

pacman -Ss tree

預期輸出：列出名稱或說明含 tree 的套件，例如 extra/tree 1.8.0-1，一個目錄檔案顯示工具。

安裝 tree（練習用安全套件）：

sudo pacman -S tree

預期輸出：顯示相依套件與大小，詢問確認，輸入 Y，安裝完成後回到提示符號。

查詢 tree 是否已安裝，並列出它安裝了哪些檔案：

pacman -Q tree
pacman -Ql tree

預期輸出：第一行顯示 tree 1.8.0-1；第二列顯示 /usr/bin/tree 等檔案路徑。

查詢已安裝套件的詳細資訊（描述、版本、相依套件）：

pacman -Qi tree

預期輸出：顯示名稱、版本、說明、授權、安裝大小、相依套件等欄位。

查詢系統上 /usr/bin/tree 是由哪個套件提供：

pacman -Qo /usr/bin/tree

預期輸出：/usr/bin/tree 是由 tree 1.8.0-1 提供。

列出明確安裝的套件（非作為依賴自動安裝的）：

pacman -Qe

預期輸出：列出你主動安裝的套件名稱與版本，一行一個。

列出不再被任何套件需要的孤立依賴（可考慮移除）：

pacman -Qdt

預期輸出：列出孤立套件名稱與版本，若無則無輸出。

清理快取中舊版本的套件檔案，釋出磁碟空間：

sudo pacman -Sc

預期輸出：顯示要刪除的快取檔案，詢問確認，輸入 Y，完成後回到提示符號。

刪除 tree 及其不再需要的依賴：

sudo pacman -Rsn tree

預期輸出：顯示要刪除的套件，詢問確認，輸入 Y，完成後回到提示符號。用 pacman -Q tree 應顯示「錯誤：找不到套件」。

### 3. 作業

1. 執行 pacman -Ss 查詢 htop，將搜尋結果中套件名稱與版本寫下來，說明 -Ss 是做什麼。
2. 用 sudo pacman -S 安裝 htop，然後用 pacman -Q 確認已安裝，再執行 htop 觀察程序畫面，離開時按 q。
3. 用 pacman -Qi htop 查詢該套件詳細資訊，寫下說明欄位與相依套件；再用 pacman -Qo /usr/bin/htop 查詢該指令由哪個套件提供。
4. 用 pacman -Ql htop 列出該套件安裝的三個檔案路徑，再用 sudo pacman -Rsn 移除 htop，用 pacman -Q 確認已移除，說明 -Rsn 與 -R 的差別。
5. 說明為什麼更新系統應使用 pacman -Syu 而不是 pacman -Sy，並說明執行 pacman 時為什麼需要 sudo，以及密碼輸入時不顯示星號是否正常。

### 4. 分級提示

提示一：pacman -Ss 是搜尋，pacman -S 是安裝，pacman -Rsn 是移除，pacman -Q 是查詢已安裝套件，pacman -Qi 是查詢套件詳細資訊，pacman -Qo 是查詢檔案歸屬套件。

提示二：執行需要修改系統的指令前加 sudo，密碼輸入時畫面不會顯示任何字元，正常現象，直接打完按 Enter。

提示三：-Syu 會同時同步資料庫並升級所有套件，避免部分升級；-Rsn 只移除該套件與未被其他套件需用的依賴，比 -R 更乾淨但仍需確認清單。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. pacman -Ss htop → 結果包含 community/htop 3.x.x-x，-Ss 表示搜尋套件資料庫，列出名稱或說明符合關鍵字的套件。
2. sudo pacman -S htop → 確認 Y 安裝 → pacman -Q htop 顯示 htop 3.x.x-x → 執行 htop 看到程序列表，按 q 離開。
3. pacman -Qi htop → 顯示說明與相依套件；pacman -Qo /usr/bin/htop → /usr/bin/htop 是由 htop 提供。
4. pacman -Ql htop 列出 /usr/bin/htop、/usr/share/man/man1/htop.1.gz 等；sudo pacman -Rsn htop → 確認 Y 移除 → pacman -Q htop 顯示找不到套件；-Rsn 移除套件與未被他用的依賴，-R 只移除套件本體可能留下孤立依賴。
5. -Sy 只更新資料庫不升級套件，會導致新安裝套件與舊系統庫版本不相容（部分升級），-Syu 一併升級所有套件維持一致；pacman 寫入 /usr 等系統目錄，需要 root 權限所以要 sudo；密碼不顯示星號是為防止偷看長度，正常。

</details>

### 完成前檢查清單

- 會用 pacman -Ss 搜尋套件並辨識套件名稱與版本
- 會用 sudo pacman -S 安裝套件，並以 pacman -Q 確認安裝結果
- 會用 pacman -Qi 查詢套件詳細資訊，用 pacman -Qo 查詢指令歸屬套件
- 會用 pacman -Ql 列出套件檔案，用 sudo pacman -Rsn 移除套件，並確認已移除
- 理解 -Syu 與 -Sy 的差別，明白 pacman 操作需要 sudo 因為要修改系統目錄，密碼不顯示星號正常


---

[← 上一課：入門 4](lesson4.html) | [回入門篇目錄](../tracks/intro.html) | [下一課：入門 6 →](lesson6.html)
