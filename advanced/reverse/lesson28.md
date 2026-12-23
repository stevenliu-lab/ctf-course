---
layout: page
title: "進階 Reverse 28：Frida hook Android"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本除錯，並讀完上一課的 jadx 與 apktool 改包重簽。本章不重複講解彙編、APK 簽名或工具安裝，直接進入以 Frida 進行 Android 執行期 hook。所有練習請在隔離環境（Android 模擬器、adb、虛擬機、網路隔離）中進行；講義不提供真實惡意樣本取得方式，也不提供任何挑戰密碼或 flag。

### 概念講解

Frida 是一個動態儀表（dynamic instrumentation）框架，能在程式執行時附加到目標行程，擷取或修改函式呼叫、參數與回傳值，而不需要重新編譯或修改 APK 檔案。與上一課的 apktool 改包重簽不同，Frida 不改變應用程式的儲存映像，而是在記憶體層級「攔截」執行流程，所以適合驗證靜態分析的假設，或繞過不願意被靜態修改的驗證邏輯。

在 Android 上，Frida 主要由兩部分組成：安裝在裝置上的 frida-server 與電腦端的 frida-tools / Frida Python 綁定。frida-server 需要在目標裝置以 root 權限啟動（或以 frida-gadget 嵌入無 root 環境，但 CTF 題目通常預設可 root 模擬器），電腦端透過 adb 轉埠連線，再用 frida-trace、frida-cli 或自訂 JavaScript 腳本進行 hook。

常見誤解之一，是以為 Frida 必須修改 APK 才能運作。事實上 Frida 透過 ptrace 機制附加到行程，在記憶體中插入 V8 引擎執行 JavaScript，修改僅存在於記憶體，重啟應用即消失；這也是為什麼 Frida 適合快速試錯，但不適合當作最終「破解」的持續交付方式。另一個誤解是認為 Frida 只能 hook Java 層，實則 Frida 也能 hook 原生庫（.so）裡的 C/C++ 函式，這點將在下一課 Native .so 逆向中延伸。還有一個誤解是覺得 hook 之後就能直接讀出 flag，實際上 Frida 只是讓你觀察與干預執行，flag 可能經過加密、拆分或動態組裝，單靠 hook 一個函式不見得就能直接取得。

跟 CTF 的關係：許多 Android reverse 題目會在 Java 層放入驗證邏輯，例如比對輸入字串、檢查簽名、呼叫防重製環境（root detection）或反模擬器判斷，這些邏輯在 jadx 裡看得到，但要確認「輸入什麼才能通過」往往需要動態觀察。用 Frida 可直接 hook 比對函式，印出傳入的兩個字串，或強制讓比對函式回傳 true，而不需要改 smali 重簽；這在面對多重驗證、動態載入類別或原生庫驗證時特別有用。出題者也常加入反 Frida 檢查（偵測 frida-server、檢查模組名稱、檢查 /proc），進階分析者需理解這些檢查原理才能繼續 hook。

白話進階深度：Frida hook 不是「找到 flag 就結束」，而是學習如何在執行期觀察與干預應用程式行為。出題者常加入無關類別、假分支、反調試檢查與動態載入 dex 來干擾分析；進階分析者需搭配 jadx 的靜態流程分析，鎖定關鍵執行路徑後再用 Frida 驗證假設。所有實驗請在隔離環境（Android 模擬器、adb、虛擬機、網路隔離）中進行，絕不在主機直接執行來源不明的 APK，講義亦不提供真實惡意樣本取得方式。基礎 Lesson 30-36 已涵蓋 Ghidra 與 gdb 操作，本章不重複教彙編或除錯基礎，直接聚焦在 Frida 動態 hook。

與靜態修改的比較：apktool 改包重簽是「靜態補丁」，修改 APK 檔案後重簽安裝，適合一次性分發修改後的應用；Frida 則是「動態攔截」，每次執行都需要重新 attach，適合快速迭代與觀察。兩者並不互斥，進階做法常是先用 jadx 讀出邏輯，用 Frida 先驗證假設是否正確，確認無誤後再決定要不要用 apktool 做持久化補丁。理解這兩種手法的適用場景，是進階 Reverse 的關鍵。

Java 層 hook 與原生層 hook 的差別：Android 應用通常分為 Java/Kotlin 層與 C/C++ 原生層（.so）。Frida 對 Java 層的 hook 相對直接，可透過 Java.use 直接替換方法實作；對原生層則需知道函式名稱或位址，常搭配 Ghidra 找出目標函式後再用 Interceptor.attach 進行 hook。本課先聚焦 Java 層，原生層 hook 留到下一課 Native .so 逆向說明。

行程附加的時機：Frida 可在應用啟動後再 attach 到已執行的行程，也可透過 frida -U -f 指令在啟動時就附加。若目標應用在啟動時就執行反 Frida 或反調試檢查，事後 attach 可能來不及；此時需考慮在應用初始化前就 attach，或先繞過檢查再 attach。這也是進階分析需評估的時機問題。

隔離環境的必要性：Frida attach 到目標行程會在記憶體中修改行為，若目標本身是來源不明的惡意 APK，動態執行可能把惡意程式帶入主機。因此所有 hook 實驗都應限定在 Android 模擬器或已隔離的虛擬機中，並配合 adb 與網路隔離，避免惡意程式利用 Frida 開啟的通道與外部通訊。講義不提供真實惡意樣本取得方式，讀者只應使用自己編譯的練習程式或 CTF 官方提供的題目。

本章重點：掌握 frida-server 啟動、行程附加、Java.use 覆寫方法與參數印出，並理解 Frida 與靜態改包的差異與適合場景。

### 指令與工具

- frida-tools / frida：電腦端 CLI 與 Python 綁定，frida-trace 可快速追蹤函式呼叫，frida-cli 執行一次性指令，frida.load 載入自訂腳本。
- frida-server：安裝在 Android 裝置上的伺服器，需 root 啟動，負責在目標行程間架橋，電腦端透過 adb 轉埠（通常 27043）連線。
- frida-trace -m "com.example.*"：追蹤指定類別的所有 Java 方法呼叫，印出參數與回傳，適合快速鎖定驗證函式。
- Frida JavaScript（Java.use）：用 Java.use("類別名稱").方法名稱.implementation 覆寫 Java 方法，可印出輸入、強制回傳特定值，或呼叫原始實作。
- adb：將 frida-server 推入裝置（adb push）、轉埠埠口（adb forward tcp:27043 tcp:27043）、列出行程（frida-ps -U）、安裝 APK（adb install）。
- frida-ps -U：列出連接裝置的行程，確認目標應用的 PID 與行程名稱，為 hook 做準備。

### 作業

自己編譯練習：講義提供極簡 Android 專案原始碼（MainActivity.java 與 AndroidManifest.xml），程式會讀取使用者輸入、與內建字串比對，比對成功顯示「驗證通過」，否則顯示「驗證失敗」。讀者請自行編譯成 APK，安裝到隔離模擬器，用 jadx 找出比對邏輯所在，接著用 Frida hook 對應的 Java 方法，印出輸入字串與比對結果，或讓比對函式一律回傳 true，確認輸入任意內容都能通過驗證。這個練習不提供密碼，目標是練習「讀邏輯 → hook 印出參數 → 強制回傳」完整流程，並體會 Frida 與 apktool 改包重簽的差異。

```java
package com.example.rev28;

import androidx.appcompat.app.AppCompatActivity;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;

public class MainActivity extends AppCompatActivity {
    private static final String SECRET = "ctf-course-28";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        final EditText input = findViewById(R.id.input);
        final TextView result = findViewById(R.id.result);
        Button check = findViewById(R.id.check);

        check.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String text = input.getText().toString();
                boolean ok = verify(text);
                result.setText(ok ? "驗證通過" : "驗證失敗");
            }
        });
    }

    private boolean verify(String text) {
        return text.equals(SECRET);
    }
}
```

練習步驟：自行建立 Android 專案（需自行建立 activity_main.xml 與對應的 Button/EditText/TextView id），編譯產生 APK。先用 jadx 確認 verify 方法與比對邏輯所在類別，再將 APK 安裝到隔離模擬器，啟動 frida-server 並轉埠，用 frida-ps -U 確認行程，接著用 Frida JavaScript hook com.example.rev28.MainActivity 的 verify 方法，印出傳入的 text 與 SECRET，並讓方法一律回傳 true。嘗試用 frida-trace 追蹤 java.lang.String.equals，觀察比對過程。講義不提供密碼，也不指定任何 crackmes.one / picoCTF 題目的 flag。

crackmes.one / picoCTF 對應題型：兩平台都有 Android reverse 類題目，通常給一個 APK，要求繞過本地驗證取得 flag。題目常混淆類別名稱、把比對邏輯拆成多個函式、加入反 Frida 檢查，或把關鍵字串加密儲存。練習時應重複本課流程：jadx 讀邏輯 → frida-ps 確認行程 → Frida hook 印出參數或強制回傳 → 在隔離模擬器驗證。講義不指定任何題目的密碼或 flag，也不提供取得真實惡意樣本的方式。

### 分級提示

提示一方向：先用 jadx 找出負責驗證的 Java 類別與方法（如 verify），確認方法簽名與參數；再將 APK 安裝到隔離模擬器，啟動 frida-server 並轉埠，用 frida-ps -U 確認目標行程，最後用 Frida JavaScript hook 該方法，印出傳入參數或讓其一律回傳 true。

提示二關鍵指令：adb push frida-server /data/local/tmp/（推入伺服器）→ adb shell "chmod 755 /data/local/tmp/frida-server"（加權限）→ adb shell "/data/local/tmp/frida-server &"（啟動）→ adb forward tcp:27043 tcp:27043（轉埠）→ frida-ps -U（列行程）→ 用 frida-trace 或自訂腳本 hook 目標方法。

<details>
<summary>參考操作步驟（僅說明步驟，不含挑戰密碼或 flag）</summary>
1. 用 jadx 開啟 APK，搜尋「驗證通過」「驗證失敗」或關鍵字串，定位 verify 方法所在的類別。
2. 記住類別全名（如 com.example.rev28.MainActivity）與方法名稱 verify 及其參數型別。
3. 將 APK 安裝到隔離模擬器，啟動應用。
4. 用 adb push 將 frida-server 推入 /data/local/tmp，加執行權限後以 root 啟動。
5. 執行 adb forward tcp:27043 tcp:27043，再用 frida-ps -U 確認目標行程與 PID。
6. 撰寫 Frida JavaScript，以 Java.use("類別全名").verify.implementation 覆寫方法，印出傳入的 text，並回傳 true。
7. 用 frida -U -f 目標行程名稱 -l 腳本.js --no-pause 執行 hook，或用 frida-trace 追蹤 String.equals。
8. 在模擬器輸入任意內容，確認驗證能被繞過；嘗試將腳本改為只印出參數而不修改行為，比較兩者差異。
</details>

### 完成勾選

- [ ] 進階 Reverse 28 Frida hook Android 已完成

---
[← 上一課：進階 Reverse 27 jadx 與 apktool 改包重簽](lesson27.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 29 Native .so 逆向 →](lesson29.html)
