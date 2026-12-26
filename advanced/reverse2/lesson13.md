---
layout: page
title: "R213：iOS app 逆向概念"
---

### 1. 概念講解

iOS app 通常以 .ipa 檔案發布，實際上是一個 zip 檔案，解壓後會看到 Payload 資料夾，裡面放著 .app 應用程式組合。
.app 組合內部包含主執行檔（Mach-O 格式）、資源檔、Info.plist 設定檔與嵌入的動態函式庫，逆向時不能只看單一執行檔。
iOS 執行檔使用 Mach-O 格式，且多為 arm64 架構，與 macOS 的 x86_64/arm64 Fat Binary 不同，通常只包含單一行動裝置架構。
代碼簽名（Code Signing）是蘋果確認 app 來源與完整性的機制，未經簽名的 app 在非越獄裝置上無法安裝或啟動，這是為了防止惡意程式執行。
FairPlay 與 App Store 加密會對主執行檔進行加密，逆向前通常需要「砸殼（dump decrypted binary）」才能取得可反組譯的程式碼。
Objective-C 採用消息發送機制（objc_msgSend），方法呼叫在執行期才動態解析，這與 C++ 的靜態虛擬函數表有不同，逆向時需追蹤消息發送而非直接跳轉。
Objective-C runtime 會在執行期維護類別（Class）與方法（Method）的結構，class-dump 等工具正是透過讀取這些資訊來產生標頭檔。
Swift 與 Objective-C 可混編，Swift 會產生額外的 metadata 與名稱修飾，反組譯 Swift 程式較 ObjC 複雜，需理解 Swift 類別與函數的表示方式。
Keychain 與 UserDefaults 是 iOS 常見的資料儲存方式，Keychain 受資料保護等級與代碼簽名保護，逆向時常檢查這兩者是否儲存了敏感資訊。
越獄（Jailbreak）會移除蘋果的安全限制，允許安裝未簽名 app 與使用 Frida、Objection 等動態分析工具，但非越獄裝置受限於沙盒與簽名機制。
常見誤解：以為越獄後就能看所有 app 的程式碼，實則加密的 app 仍需砸殼，且部分 app 會偵測越獄環境並拒絕執行。
常見誤解：以為 iOS 逆向一定需要真實裝置，實則 Xcode 模擬器可用於部分靜態分析，但動態行為與硬體相關功能仍需實機。
常見誤解：以為砸殼後就能直接閱讀原始碼，實則砸殼只取得二進位機器碼，仍需反組譯器與 runtime 資訊才能理解邏輯。
Info.plist 記錄了應用程式的識別碼（Bundle ID）、版本、所需權限與背景模式，這些資訊有助於理解 app 的執行環境與限制。
Entitlements 權限檔案記錄了 app 請求的系統權限，如存取相機、定位與 Keychain，逆向時應檢查這些權限是否與 app 功能相符。
iOS 逆向常見目標包括找出隱藏功能、分析網路通訊協定、檢查敏感資料儲存，這對 CTF 與安全研究都有幫助。
本課只講 iOS app 格式、代碼簽名原理與逆向工具使用，不教繞過商業 app 授權或反作弊，所有練習請使用自己編譯的無害程式或公開 CTF iOS 題目。

### 2. 指令與工具

下列範例僅適用於自己編譯的無害練習程式，或公開 CTF iOS 題目，不得拿來分析商業 iOS app 或真實樣本。
先確認 IPA 檔案類型與內部結構，IPA 本質是 zip，可用 unzip 列出 Payload 與 .app 組合內容：

```bash
file practice_app.ipa
unzip -l practice_app.ipa
```

解壓 IPA 後，進入 Payload/*.app 資料夾，主執行檔通常與資料夾同名，可用 file 確認是 Mach-O 與架構（macOS 上較完整，Linux 僅能以 file 初步判斷）：

```bash
unzip -o practice_app.ipa -d payload_dir
file payload_dir/Payload/PracticeApp.app/PracticeApp
```

使用 otool 列出 Objective-C 類別與方法，確認有哪些自訂類別（macOS 上執行，otool 為 Mach-O 專屬工具）：

```bash
otool -ov payload_dir/Payload/PracticeApp.app/PracticeApp | grep -iE "Practice|check|verify|flag|secret|decrypt"
```

使用 nm 列出符號表，尋找與驗證、加密、解密相關的函數名稱，若符號被刪除則資訊較少，需依賴反組譯：

```bash
nm -arch arm64 payload_dir/Payload/PracticeApp.app/PracticeApp | grep -iE "check|verify|decrypt|encrypt|license"
```

使用 strings 提取可讀字串，尋找 URL、API 端點、錯誤訊息與可能的金鑰，這個指令可在 Linux 與 macOS 上執行：

```bash
strings -a payload_dir/Payload/PracticeApp.app/PracticeApp | grep -iE "http|https|api|key|token|error|fail|secret"
```

使用 class-dump 產生 Objective-C 標頭檔，檢視類別層級與方法簽名（macOS 上執行）：

```bash
class-dump -H payload_dir/Payload/PracticeApp.app/PracticeApp -o headers
```

若要動態追蹤方法呼叫，可在越獄裝置上安裝 Frida 後使用 frida-trace（僅限自己編譯或公開 CTF 題目，不得用於商業 app）：

```bash
frida-trace -i "*[* check*]" -F PracticeApp
frida-trace -i "objc_msgSend" -F PracticeApp
```

每一步分析後都應記錄「ipa 結構、主執行檔架構、發現的自訂類別、可疑字串與所需權限」，這比直接嘗試砸殼更能掌握全貌。
不要對商業 iOS app 進行砸殼、重簽名或安裝到非授權裝置，這可能違反授權條款與當地法令，練習請限定在自己編譯的無害程式或公開 CTF 題目。

### 3. 作業

1. 解釋 IPA 檔案實際上是什麼格式，解壓後 Payload 資料夾內的 .app 組合通常包含哪些關鍵檔案（概念驗證題）。
2. 說明 iOS 代碼簽名存在的目的，以及未簽名 app 在非越獄裝置上會發生什麼情況（概念驗證題）。
3. 說明 Objective-C 消息發送機制與 C++ 虛擬函數呼叫的差異，並說明為什麼逆向 iOS app 時需關注 objc_msgSend（概念驗證題）。
4. 編譯一個簡單的 Objective-C 程式（自訂一個類別與方法），用 otool -ov 列出其類別，找出 main 與自訂類別名稱（實作題；需 macOS，無 macOS 者可改用公開 CTF iOS IPA 與 strings 分析）。
5. 用 strings 與 otool 分析自己編譯或公開 CTF iOS IPA 的主執行檔，列出至少三個可疑字串或類別名稱，並說明為什麼可疑（實作題）。

### 4. 分級提示

提示一：IPA 本質是 zip，解壓後看到 Payload/*.app，裡面的主執行檔就是 Mach-O 二進位，Info.plist 則記錄識別碼與權限。
提示二：代碼簽名是蘋果用來驗證 app 來源與完整性的機制，未簽名的 app 在非越獄裝置會被系統拒絕安裝或啟動。
提示三：otool -ov 可列出 Objective-C 類別，strings 可找出可讀字串，class-dump 則能產生標頭檔以檢視類別層級與方法。

<details><summary>參考作答（摺疊，僅供自己作業完成後參考）</summary>

1. IPA 是 zip 檔案，解壓後通常有 Payload 資料夾，裡面放 .app 組合，內含主執行檔（Mach-O）、資源檔、Info.plist 與嵌入 dylib。
2. 代碼簽名讓蘋果能確認 app 來自哪個開發者且未被竄改，未簽名 app 在非越獄裝置上無法通過系統檢查而無法安裝或執行。
3. Objective-C 方法呼叫在執行期透過 objc_msgSend 動態解析目標方法，而 C++ 虛擬函數多在編譯期確定虛擬表，逆向 iOS 時需追蹤消息發送而非直接追蹤固定跳轉位址。
4. 編譯後用 `otool -ov 執行檔` 會列出 Objective-C 類別，應能看到自訂類別與 `main`，具體名稱依程式而定。
5. 可疑字串常見於 URL、API 端點、金鑰、錯誤訊息；可疑類別名稱可能包含 Check、Verify、License、Secret、Decrypt 等關鍵字，需結合上下文判斷。

</details>

### 完成前檢查清單

- 已理解 IPA 與 .app 組合結構，並能說明 Mach-O 與代碼簽名在 iOS 中的角色
- 已用 file、unzip、otool、nm、strings 對練習程式或公開 CTF iOS IPA 完成基礎靜態分析
- 已嘗試用 class-dump 或 frida-trace 觀察 Objective-C 類別與方法呼叫（或理解其原理）
- 作業 1-5 題皆已完成，且未複製其他人的答案
- 未嘗試砸殼、重簽名或安裝商業 iOS app，所有練習皆使用自己編譯或公開 CTF 題目


### 賽題拆解（進階附錄）

這課對應的真實賽題型態：iOS app 逆向題。拆解切入：先看 Info.plist、entitlements 與主執行檔，賽題常把檢查放在本地、把 key 藏在資源檔。
配套練習在 ctf-labs 的 `r213/` 資料夾（README 看任務、challenge.py 是題目、
solution.md 做完再看）。先自己拆，卡住再對照本課概念，不要先看解答。

---

[上一課 R212](../reverse-r1.html) | [回進階 Reverse 目錄](../reverse-r2.html) | [下一課 R214](lesson14.md)
