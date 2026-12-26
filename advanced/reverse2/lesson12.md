---
layout: page
title: "R212：macOS / Mach-O 逆向"
---

### 1. 概念講解

Mach-O（Mach Object）是 macOS 與 iOS 執行檔的標準格式，類似 Linux 的 ELF 與 Windows 的 PE，但結構與指令集皆有不同。
macOS 應用程式通常以「應用程式組合（App Bundle）」形式存在，內部是一個資料夾，裡面包含執行檔、資源檔與 Info.plist 設定檔，逆向時不能只看單一執行檔。
Mach-O 檔案由標頭（Header）、載入指令（Load Commands）與資料區段組成，標頭會記錄 CPU 類型（如 x86_64 或 arm64）與檔案類型（可執行檔、動態函式庫、組合檔）。
Fat Binary（Universal Binary）是一種將多種架構的 Mach-O 包在同一個檔案中的格式，讓同一個應用程式能在 Intel Mac 與 Apple Silicon Mac 上執行，逆向時需先選擇要分析哪個架構。
動態連結庫在 macOS 中常見副檔名為 .dylib，程式會透過 dyld（動態連結器）在載入時解析函數位址，這與 Linux 的 ld.so 類似但命令與工具不同。
macOS 有較嚴格的安全機制，例如 Gatekeeper 檢查簽名、Hardened Runtime 限制程式行為、System Integrity Protection 保護系統檔案，這些都會影響能否除錯或修改程式。
常見誤解：以為 macOS 程式跟 Linux 幾乎一樣，直接用 readelf 或 objdump 就能分析，實則 Mach-O 需要 otool、nm、otool -l 等專屬工具。
常見誤解：以為所有 macOS 執行檔都是 x86_64，實則新 Mac 多為 arm64，且許多檔案是 Fat Binary，分析前必須先確認架構。
常見誤解：以為在 macOS 上除錯跟 Linux 一樣自由，實則 System Integrity Protection 與簽名機制會限制除錯器附加到某些程式，需要額外權限或關閉特定保護。
常見誤解：以為 App Bundle 裡面只有一個執行檔，實則資源、框架與設定檔都在組合內，逆向時可能需要檢查 Info.plist 與嵌入的 dylib。
逆向 macOS 程式時，先要理解執行檔如何載入、哪些函數來自系統庫，再決定是靜態分析 Mach-O 結構，還是動態觀察執行期行為。
理解 Mach-O 格式有助於分析 macOS 惡意軟體如何持久化、如何隱藏函數呼叫，以及為何某些程式在非簽名環境下無法啟動。
macOS 上的 C++ 程式會使用名稱修飾（Name Mangling），nm 輸出的符號名稱通常是經過修飾的，需配合 `c++filt` 還原成可讀的函數名稱。
逆向時也可檢查 Info.plist 檔案，其中記錄了應用程式的識別碼、版本與所需權限，這些資訊有助於理解程式的執行環境與限制。
本課只講 macOS / Mach-O 格式與逆向工具使用原理，不教繞過 macOS 商業軟體的簽名驗證或反作弊機制，所有練習請使用自己編譯的無害程式。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害練習程式，或公開 CTF 挑戰題，不得拿來分析真實惡意樣本或商業軟體。
先用 file 確認檔案是 Mach-O 還是 Fat Binary，並查看包含哪些架構：

```bash
file practice_macho_demo
lipo -archs practice_macho_demo
```

若是 Fat Binary，可用 lipo 提取特定架構（例如 x86_64）到獨立檔案，再進行分析，避免架構不符導致反組譯錯誤：

```bash
lipo -thin x86_64 practice_macho_demo -output practice_macho_x86_64
```

使用 otool 查看 Mach-O 標頭與載入指令，確認檔案類型、CPU 類型與連結的動態函式庫：

```bash
otool -h practice_macho_demo
otool -L practice_macho_demo
```

使用 nm 列出符號表，找出 main 函數與其他自訂函數的位址，若符號被刪除（stripped）則會較少資訊，這時需依賴反組譯：

```bash
nm practice_macho_demo | grep -iE "main|check|verify|license"
```

使用 otool -tV 或 objdump 反組譯特定函數，查看指令序列與控制流，macOS 上 objdump 對 Mach-O 的支援有限，建議優先用 otool 或安裝 gnu objdump：

```bash
otool -tV -V practice_macho_demo | grep -A30 "<main>:"
```

使用 strings 提取可讀字串，尋找與框架、函數名稱、錯誤訊息相關的關鍵字，這些常是分析起點：

```bash
strings -a practice_macho_demo | grep -iE "framework|error|license|check|fail"
```

動態分析可用 lldb（macOS 預設除錯器）附加到程式，觀察執行期行與函數呼叫，若遇到 System Integrity Protection 限制，可能需要以管理員身分執行或調整安全性設定：

```bash
lldb ./practice_macho_demo
(lldb) breakpoint set --name main
(lldb) run
```

每一步分析後都應記錄「檔案是 Fat Binary 還是單一架構、連結了哪些系統庫、main 函數在哪裡、看到什麼可疑字串」，這比直接開反組譯器更能掌握全貌。
若符號被刪除，可用 `c++filt` 將修飾後的 C++ 符號還原，協助判斷函數用途與類別歸屬。
不要嘗試對商業 macOS 軟體應用這些工具繞過簽名或授權，這違反授權條款且可能觸法，練習請限定在自己編譯或公開 CTF 題目。

### 3. 作業

1. 編譯一個簡單的 C 程式為 macOS 執行檔，用 file 與 lipo 確認其架構，並說明若在 Intel Mac 上編譯後拿到 Apple Silicon Mac 執行會發生什麼（概念驗證題）。
2. 用 otool -L 檢查練習程式連結了哪些動態函式庫，列出三個系統庫名稱，並說明每個庫大致提供什麼功能（概念驗證題）。
3. 用 nm 列出練習程式的符號，找出 main 函數位址，再用 otool -tV 反組譯 main，找出第一個條件跳轉指令並說明其可能的分支含義（實作題）。
4. 撰寫一個使用自訂函數的練習程式，將其編譯後用 `strip` 移除符號表，再用 nm 確認符號已消失，並說明在沒有符號的情況下逆向會變困難的原因（實作題）。
5. 閱讀公開關於 Gatekeeper 與 Hardened Runtime 的簡介，寫下這兩個安全機制分別會對逆向分析造成什麼限制，各用兩句話說明（概念驗證題）。

### 4. 分級提示

提示一：Fat Binary 是多個架構的 Mach-O 被包在同一個容器中，lipo -archs 可列出所有架構，lipo -thin 可將其中一個架構取出為獨立檔案。
提示二：otool -L 列出的是動態函式庫依賴，而 otool -h 則是 Mach-O 標頭資訊，兩者用途不同，分析前先搞清楚自己想看的是依賴庫還是檔案結構。
提示三：符號被 strip 後，nm 就看不到函數名稱，逆向時必須靠反組譯器從程式進入點開始尋找 main，或從字串交叉參考反推函數用途。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. 若在 Intel Mac 編譯為 x86_64，在 Apple Silicon Mac 上若沒有安裝 Rosetta 2 轉譯層，就無法直接執行；若是 Fat Binary 同時包含 arm64 則可原生執行。
2. 常見系統庫包括 libSystem.B.dylib（提供系統呼叫與 C 函式庫）、libc++.1.dylib（C++ 標準庫）、libobjc.dylib（Objective-C 執行期），具體依程式而定。
3. main 函數的條件跳轉通常對應 if-else 或迴圈條件，例如 cmp 測試數值後配合 je/jne/jl/jg 跳轉，分支含義需結合上下文變數判斷。
4. strip 移除符號後，nm 將不再列出函數名稱與位址，逆向者無法直接知道哪個位址是 main，必須從入口點開始追蹤或透過字串交叉參考推斷，分析時間會顯著增加。
5. Gatekeeper 主要限制未簽名或來自分開發者的應用程式執行，可能讓分析者無法輕易開啟練習檔；Hardened Runtime 則限制程式的行為（如禁止動態產生可執行程式碼），這會影響除錯器附加與自修改程式碼的觀察。

</details>

### 完成前檢查清單

- 已理解 Mach-O 與 ELF、PE 的差異，並能說明 Fat Binary 與單一架構檔的分別
- 已用 file、lipo、otool、nm 對自己編譯的 macOS 練習檔完成基礎分析
- 已嘗試用 otool 或 lldb 觀察練習程式的反組譯與執行期行為
- 作業 3-5 題皆已完成，且未複製其他人的答案
- 未嘗試繞過 macOS 商業軟體的簽名或安全機制，所有練習皆使用自己編譯或公開 CTF 題目


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：macOS 逆向題。拆解切入：Mach-O 先看 load commands 與 Objective-C/Swift metadata，工具鏈與 ELF 不同但流程一樣：定位比對段。
配套練習在 ctf-labs 的 `r212/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R211](lesson11.md) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R213](lesson13.md)
