---
layout: page
title: "進階 Reverse 26：APK 結構"
---

讀者應已完成基礎 Lesson 30-36，熟悉 Ghidra 反組譯與 gdb 基本除錯。本章不重複講解彙編、ELF/PE 格式或工具安裝，直接進入 Android APK 檔案結構與靜態分析。所有練習皆以讀者自行編譯的 Android 專案為主，並在隔離環境（Android 模擬器、adb 與虛擬機）中進行；講義不提供真實惡意樣本取得方式，也不提供任何挑戰密碼或 flag。

### 概念講解

APK（Android Package Kit）本質上是一個 ZIP 檔案，副檔名改為 .apk，內部將 Android 應用程式執行所需的所有元件打包在一起。主要包含 Dalvik/ART 位元組碼（classes.dex）、原生程式庫（lib/*/*.so）、編譯後的資源（resources.arsc 與 res/）、應用程式清單（AndroidManifest.xml）以及簽名憑證與雜湊（META-INF/）。理解這個結構，是從 Android 應用反向分析的起點，也是進入 jadx 與 apktool 改包重簽的基礎。

初學者最常見的誤解，是以為 APK 裡直接保存了 Java 原始碼。事實上，Java 原始碼在編譯時已轉為 Dalvik 位元組碼（.dex），再經 ART 運行時編譯為機器碼。jadx、CFR 等工具還原出的 Java 程式碼，只是從位元組碼反推的近似結果，變數名稱、註解與行號通常會遺失，反編譯結果不等於原始碼，切勿將其當成原始專案直接修改。

另一個常見誤解是認為解開 APK 就等於拿到 flag。CTF 題目常把關鍵驗證邏輯藏在原生庫（.so）裡，或用 ProGuard/R8 混淆變數與類別名稱，甚至在運行時透過 DexClassLoader 動態載入經加密的額外 dex。光看 strings 輸出或 AndroidManifest.xml，往往只能看到表面資訊，無法直接得出驗證條件。

跟 CTF 的關係：大部分 Android reverse 題目從提取 APK、檢查簽名、反編譯 dex、分析原生庫開始。熟悉 APK 各區塊用途，能快速判斷這個檔案該用 jadx 還是 Ghidra，哪個是資源、哪個是位元組碼、簽名方案為何，這些判斷直接決定後續分析效率。錯誤地將原生庫當成 dex 分析，或用錯誤工具打開 resources.arsc，都會浪費大量時間。

進階一點，APK 的簽名機制（V1/JAR、V2、V3 簽名方案）也是重要考點。篡改 APK 內容後若不重新簽名，安裝時會被系統拒絕；這正是下一課「jadx 與 apktool 改包重簽」的背景。本課僅講結構與靜態分析，不涉及惡意樣本取得，所有實驗請在隔離環境中進行，絕不在主機直接執行來源不明的 APK。

白話進階深度：分析 APK 不像解謎只有一個標準答案，而是假設驗證過程。靜態階段提出假設（「這個類別負責驗證輸入」），再用 jadx 或 Ghidra 驗證，發現關鍵邏輯在 .so 裡時，才切換到原生反組譯。兩者反覆往來，才能還原完整驗證流程。出題者常加入無關類別、假分支與混淆名稱來干擾分析，進階分析者需從大量雜訊中識出關鍵執行路徑。

最後強調分析範圍：本課僅討論 APK 結構、靜態反編譯與隔離環境，不講授如何取得真實惡意樣本，也不鼓勵在實體機或無隔離保護的情況下執行任何未知 APK。讀者所有實作應限於自行編譯、原始碼完全可控的練習程式，並在模擬器或虛擬機中完成。

各區塊進一步說明：classes.dex 儲存 Dalvik 位元組碼，可有多個（classes2.dex、classes3.dex）用於突破單一 dex 方法數上限；resources.arsc 是編譯後的二進位資源表，包含字串、樣式與佈局引用，不是純文字；lib/ 依 ABI 子目錄（armeabi-v7a、arm64-v8a、x86_64 等）存放原生函式庫，反組譯時需選對對應架構；assets/ 存放未經編譯的原始資產，可直接提取檢視；META-INF/ 則包含 MANIFEST.MF、CERT.SF 與 CERT.RSA 等簽名與雜湊資訊，驗證 APK 完整性與簽署身分。認清這些區塊的差異，才能避免用錯分析工具，例如嘗試用 jadx 開啟 .so 或用 Ghidra 直接解析 resources.arsc，都會得到無意義的結果。

Dalvik 指令是以登記機（register-based）為基礎，與一般 CPU 的堆疊型指令集不同，反組譯出的 smali 組合語言會直接反映登記機操作與型別簽章。AndroidManifest.xml 宣告應用的元件（Activity、Service、BroadcastReceiver、ContentProvider）、所需權限與最小 SDK 版本，是理解應用進入點與攻擊面的重要線索。簽名不僅用於安裝時的身分驗證，更新時也必須用相同憑證簽名，否則系統會拒絕覆蓋安裝。這些機制都是 CTF Android 逆向題目中常見的切入點。

APK 與 Android 執行時期的關係也值得留意：安裝時系統會將 dex 位元組碼編譯為 OAT（AOT）或在運行時 JIT 編譯為機器碼，靜態分析看到的 dex 指令不一定完全對應實際執行的機器碼，這也是動態除錯能補充靜態分析盲點的原因。

### 指令與工具

- `aapt` / `aapt2`：Android Asset Packaging Tool，用來列出 APK 裡的資源、權限、Activity 與簽名資訊，適合快速掃描應用程式骨架。
- `apktool`：將 APK 反編譯成資源目錄與 smali 組合語言，也能重新打包，是 APK 分析與改包的基礎工具。
- `jadx` / `jadx-gui`：將 Dalvik 位元組碼（.dex）反編譯成可讀的 Java 程式碼，適合看業務邏輯與驗證流程。
- `unzip` / `zip`：APK 本質就是 ZIP，可直接用解壓縮工具列出內容與提取 classes.dex、resources.arsc、lib/ 等檔案。
- `dexdump`：Android SDK 提供，用來反組譯 .dex 檔案，顯示類別、方法與位元組碼指令，適合命令列環境下快速檢視。
- `strings`：從二進位檔案中提取可列印字串，適合快速找尋可疑 URL、金鑰或訊息片段。
- `ghidra`：對原生庫（.so）或 dex 做靜態反組譯，適合分析混淆後的原始碼與原生驗證邏輯。
- `adb`：Android Debug Bridge，用於在模擬器或實體機上安裝、啟動、拉取與推送 APK，進行隔離環境動態觀察。

### 作業

請自行編譯以下 Android 練習專案，並在隔離環境中分析，不提供密碼或 flag：

練習 A：APK 結構拆解。使用 Android Studio 建立一個 Hello World 專案，編譯後產生 APK，用 `apktool d` 與 `jadx` 分別反編譯，觀察 `classes.dex`、`AndroidManifest.xml`、`resources.arsc` 與 `lib/` 目錄的內容，比較兩種工具的輸出差異，確認每個區塊的用途。

```xml
<!-- AndroidManifest.xml 範例（請依自己的專案包名與 Activity 調整） -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.practice">

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name">

        <activity android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
```

```kotlin
// MainActivity.kt 範例：簡單按鈕驗證邏輯，請自行擴充並觀察反編譯結果
package com.example.practice

import android.os.Bundle
import android.widget.Button
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val btn = findViewById<Button>(R.id.btn_check)
        btn.setOnClickListener {
            val input = "practice-input" // 請自行替換為你的輸入邏輯
            if (verify(input)) {
                Toast.makeText(this, "驗證通過", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(this, "驗證失敗", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun verify(input: String): Boolean {
        // 請自行實作驗證邏輯，並觀察 jadx 反編譯後的條件分支
        return input == "practice-input"
    }
}
```

練習 B：原生庫整合。撰寫一個含有原生庫（C/C++ 透過 NDK 編譯）的簡易 APK，將驗證邏輯寫在 `.so` 裡，用 `dexdump` 與 Ghidra 分析原生函式，嘗試找出驗證條件；請在模擬器中進行，不在主機執行。

```c
/* jni/verify.c - 原生驗證練習，請自行修改邏輯與佔位符，不放入真實 flag */
#include <jni.h>
#include <string.h>

JNIEXPORT jboolean JNICALL
Java_com_example_practice_Verifier_nativeVerify(JNIEnv *env, jclass clazz, jstring input) {
    const char *in = (*env)->GetStringUTFChars(env, input, NULL);
    jboolean result = JNI_FALSE;

    /* 請自行實作驗證邏輯，此處僅為示例框架 */
    if (strcmp(in, "practice-native") == 0) {
        result = JNI_TRUE;
    }

    (*env)->ReleaseStringUTFChars(env, input, in);
    return result;
}
```

練習 C：簽名與重新打包嘗試。使用 `aapt2 dump badging` 查看 APK 的權限、Activity 與簽名方案，嘗試修改 `AndroidManifest.xml` 後用 `apktool` 重新打包，觀察在模擬器中安裝時簽名驗證的行為（請僅在模擬器進行，不安裝到實體機）。

對應題型：crackmes.one 與 picoCTF 上的 Android 逆向題目，通常會提供一個 APK 檔案，要求你從中提取隱藏訊息或繞過驗證，練習從 APK 結構入手，逐層拆解 dex 與原生庫。這類題目不提供真實惡意樣本，而是模擬常見驗證邏輯；請僅在隔離環境分析自編譯練習與官方題目檔案，不尋找或分享題目密碼。

### 分級提示

提示一方向：先把 APK 當成 ZIP 檔案解壓，確認裡面有哪些檔案；然後用 `apktool` 把資源與 smali 拆出來，優先看 `AndroidManifest.xml` 與主 Activity 進入點，再用 `jadx` 追蹤驗證邏輯。

提示二關鍵指令：`apktool d <apk>` 反編譯資源與 smali；`jadx-gui <apk>` 直接開啟 APK 看 Java 反編譯結果；`aapt2 dump badging <apk>` 查看權限、Activity 與簽名；`ghidra` 導入 `lib/` 下的 `.so` 做原生程式碼分析；`adb install <apk>` 在模擬器中安裝測試。

<details>
<summary>參考作答（摺疊，僅供自查，不含任何挑戰密碼或 flag 答案）</summary>
1. 用 `unzip -l` 列出 APK 內容，確認有 `classes.dex`、`resources.arsc`、`AndroidManifest.xml` 與 `lib/` 等目錄。
2. 用 `apktool d` 拆解出來，閱讀 `AndroidManifest.xml` 找到 launcher Activity，再用 `jadx` 追蹤該 Activity 的 `onCreate` 與按鈕點擊事件。
3. 若發現關鍵邏輯呼叫原生函式，則到 `lib/` 目錄找對應的 `.so`，用 Ghidra 反組譯並尋找字串比對或整數比對的邏輯。
4. 所有分析皆靜態進行，不需在實體裝置執行未知 APK；改包與安裝請僅在模擬器中進行，執行後用快照還原環境。
</details>

### 完成勾選

- [ ] 進階 Reverse 26 APK 結構 已完成

---

[← 上一課：進階 Reverse 25 惡意程式分析概念](lesson25.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 27 jadx 與 apktool 改包重簽 →](lesson27.html)
