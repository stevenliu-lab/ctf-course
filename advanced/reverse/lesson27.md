---
layout: page
title: "進階 Reverse 27：jadx 與 apktool 改包重簽"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本除錯。本章不重複講解彙編、ELF/PE 格式或工具安裝，直接進入 Android APK 改包與重簽流程。所有練習皆以讀者自行編譯的 Android 專案為主，並在隔離環境（Android 模擬器、adb 與虛擬機）中進行；講義不提供真實惡意樣本取得方式，也不提供任何挑戰密碼或 flag。

### 概念講解

APK 本質是一個經過簽名的 ZIP 檔案，Android 系統在安裝時會驗證簽名是否一致。
一旦你修改了 APK 裡的任何位元組（無論是改 smali 指令、換圖片，還是改 AndroidManifest.xml），
原本的簽名就會失效，安裝時會被系統直接拒絕。這就是「改包重簽」的核心問題：
反編譯看邏輯很容易，但要把修改後的 APK 重新打包並安裝，就必須理解簽名機制與重簽流程。

jadx 與 apktool 扮演不同角色，這是初學者最常搞混的地方。jadx 是反編譯器，
它把 classes.dex 還原成類似 Java 的原始碼，方便你讀驗證邏輯、找關鍵比對函式；
但 jadx 不會也無法把修改後的 Java 碼重新編譯進 APK。apktool 則把 APK 拆解成 smali 位元組碼文字
與 res/ 資源目錄，你可以直接編輯 smali 指令或替換資源，再用 apktool b 打包。
換句話說，用 jadx 讀邏輯，用 apktool 改程式碼，這兩者是互補而非替代關係。

常見誤解之一，是以為 apktool 打包出來的 APK 可以直接安裝。事實上 apktool b 產生的 APK
並未簽名，或是簽名資訊不完整，必須再用 apksigner 以偵錯金鑰庫重新簽名，
才能在模擬器或已 root 的裝置上安裝。另一個誤解是認為重簽後的 APK 簽名與原題目相同，
實則重簽產生全新簽名，與原 APK 無關；在 CTF 環境中這通常沒問題，
但在實機上若要覆蓋安裝既有應用，簽名不一致會導致安裝失敗。

簽名方案也要有基本概念：V1（JAR 簽名）、V2（完整 APK 簽名）、V3 簽名方案。
較新的 apktool 與 apksigner 預設會處理 V1/V2/V3，但在舊裝置上，V2/V3 簽名可能無法驗證，
這時需確認目標裝置的最低支援。理解這一點能避免「明明簽名了卻安裝不上」的情況。
重簽時通常會一併執行 zipalign 做位元組對齊，這是讓 APK 符合安裝要求的常見步驟。

跟 CTF 的關係：許多 Android reverse 題目會給一個經過混淆的 APK，flag 藏在本地字串比對、
經過 ProGuard/R8 混淆後的類別名稱，或原生庫（.so）裡。進階做法是先用 jadx 還原出驗證邏輯，
確認哪裡比對輸入，再用 apktool 將對應的 smali 指令改成「一律成功」或跳過比對，
重簽後安裝到隔離模擬器執行，從而繞過驗證取得 flag。這不只是改一個常數，
而是對驗證流程本身進行補丁（patch）。出題者有時會在比對前後加入反調試檢查或動態載入額外 dex，
讓單純改一處 smali 就失效，這時需要結合 jadx 的靜態流程分析與模擬器執行觀察行為。

白話進階深度：改包重簽不是「找到 flag 就結束」，而是學習如何在不懂原始碼的情況下，
改變應用程式的執行行為。出題者常加入無關類別、假分支、反調試檢查與動態載入 dex 來干擾分析；
進階分析者需從大量雜訊中識出關鍵執行路徑，判斷哪個 smali 檔才是真正負責驗證的。
所有實驗請在隔離環境（Android 模擬器、adb、虛擬機、網路隔離）中進行，
絕不在主機直接執行來源不明的 APK，講義亦不提供真實惡意樣本取得方式。
基礎 Lesson 30-36 已涵蓋 Ghidra 與 gdb 操作，本章不重複教彙編或除錯基礎，
直接聚焦在 APK 改包與重簽的實務。

### 指令與工具

- jadx / jadx-gui：反編譯 APK 成類 Java 原始碼，用來讀驗證邏輯、找關鍵比對函式；只讀不寫入，無法直接把修改後的碼打包回 APK。
- apktool：將 APK 反編譯為 smali 與 res/ 資源（apktool d），編輯後重新打包（apktool b）；這是修改 smali 指令的核心工具。
- apksigner：Android SDK build-tools 提供，以偵錯金鑰庫（debug.keystore）為 APK 重新簽名，產出可安裝的 APK；支援 V1/V2/V3 簽名方案。
- keytool：產生或管理 Java 金鑰庫，用來建立偵錯簽名憑證，或查看既有 APK 的簽名資訊。
- zipalign：對 APK 檔案進行位元組對齊，部分 Android 版本安裝前需要；apksigner 新版通常會自動處理。
- adb：將重簽後的 APK 安裝到模擬器（adb install）、擷取日誌（adb logcat）、啟動活動（adb shell am start），驗證修改後的行為。
- dex2jar + jd-gui（參考）：將 dex 轉成 jar 再反編譯，作為 jadx 結果的交叉驗證。

### 作業

自己編譯練習：講義提供一個極簡 Android 專案原始碼（MainActivity.java 與 AndroidManifest.xml），程式會讀取使用者輸入、與內建字串比對，比對成功顯示「驗證通過」，否則顯示「驗證失敗」。讀者請自行編譯成 APK，用 jadx 找出比對邏輯所在，再用 apktool 將對應的 smali 指令改成一律成功（例如把條件跳轉改為 nop，或直接讓函式回傳 true），用 apksigner 重簽後安裝到模擬器，確認輸入任意內容都能通過驗證。這個練習不提供密碼，目標是練習「讀邏輯 → 改 smali → 重簽安裝」完整流程。

```java
package com.example.rev27;

import androidx.appcompat.app.AppCompatActivity;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;

public class MainActivity extends AppCompatActivity {
    private static final String SECRET = "ctf-course-27";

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
                if (text.equals(SECRET)) {
                    result.setText("驗證通過");
                } else {
                    result.setText("驗證失敗");
                }
            }
        });
    }
}
```

練習步驟：將上述 MainActivity.java 放入自建的 Android 專案（需自行建立 activity_main.xml 與對應的 Button/EditText/TextView id），編譯產生 APK。先用 jadx 確認比對邏輯在哪一個類別與方法，再用 apktool 反編譯該 APK，找到對應的 smali 檔，將 if-equalse / if-ne 等條件跳轉改為 nop 或讓檢查函式直接回傳 true，接著用 apktool b 打包，再用 apksigner 以 debug.keystore 重簽，最後用 adb install 安裝到隔離模擬器測試。

crackmes.one / picoCTF 對應題型：兩平台都有 Android reverse 類題目，通常給一個 APK，要求繞過本地驗證取得 flag。題目常混淆類別名稱、把比對邏輯拆成多個函式，或把關鍵字串加密儲存。練習時應重複本課流程：jadx 讀邏輯 → apktool 改 smali → 重簽 → 在隔離模擬器執行。講義不指定任何題目的密碼或 flag，也不提供取得真實惡意樣本的方式。

### 分級提示

提示一方向：先用 jadx 讀出比對函式的結構與字串常數，找到負責「成功/失敗」分歧的條件跳轉；再用 apktool 反編譯 APK，在對應 smali 檔中找到同樣的條件指令（如 if-eqz、if-ne），將其改為 nop 或直接讓函式返回 true，然後重簽安裝驗證。

提示二關鍵指令：apktool d app.apk（反編譯）→ 編輯 smali → apktool b dist/（打包）→ apksigner sign --ks debug.keystore --ks-key-alias androiddebugkey dist/app.apk（重簽）→ adb install dist/app.apk（安裝）→ adb logcat（觀察日誌）。

<details>
<summary>參考操作步驟（僅說明步驟，不含挑戰密碼或 flag）</summary>
1. 用 jadx 開啟 APK，搜尋「成功」「失敗」或關鍵字串，定位比對函式。
2. 記住該函式所在的類別名稱與方法名稱。
3. 執行 apktool d app.apk，在 smali/ 目錄下找到對應的 .smali 檔。
4. 搜尋相同的字串常數或方法呼叫，找到條件跳轉指令（例如 if-eqz v0, :cond_x）。
5. 將條件跳轉改為 nop，或把返回值改為 const/4 v0, 0x1 並 return，儲存檔案。
6. 執行 apktool b dist/ 重新打包。
7. 用 apksigner 與 debug.keystore 重簽產出的 APK。
8. 用 adb install 安裝到模擬器，輸入任意內容確認能繞過驗證。
</details>

### 完成勾選

- [ ] 進階 Reverse 27 jadx 與 apktool 改包重簽 已完成

---
[← 上一課：進階 Reverse 26 APK 結構](lesson26.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 28 Frida hook Android →](lesson28.html)
