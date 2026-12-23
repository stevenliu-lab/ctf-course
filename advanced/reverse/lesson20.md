---
layout: page
title: "進階 Reverse 20：.NET 與 Java 逆向"
---

### 1. 概念講解

.NET 與 Java 不是直接編譯成機器碼執行的傳統二進位程式，而是編譯成中介語言（managed code / bytecode），再在執行時期（runtime）由虛擬機轉譯為機器碼。這使得它們的二進位檔保留了豐富的中繼資料（metadata）與型別資訊，反編譯後能還原接近原始碼的假碼，甚至完整的類別名稱、方法名稱與欄位名稱；這也是進階 Reverse 課程從 C/C++ 轉向受控環境（managed runtime）的原因。

.NET 編譯出 Common Intermediate Language (CIL，舊稱 MSIL)，由 Common Language Runtime (CLR) 執行，並透過 Just-In-Time (JIT) 編譯器在運行時轉成 x86/x64 機器碼。組件（assembly，.exe / .dll）內包含 manifest、中繼資料表與 CIL 指令；ILDASM、dnSpy、dnlib、ILSpy、dotPeek 等工具都能讀取這些中繼資料並反編譯成 C# 程式碼。常見 CTF 題目會將密碼與驗證邏輯寫在 C# 類別中，反編譯後幾乎可直接讀出比對條件，但進階關卡會搭配混淆器（如 ConfuserEx）將方法名稱改成無意義字串、插入無用控制流、甚至將字串加密儲存，這時需在 dnSpy 中動態除錯、下斷點檢視 JIT 後的執行或 dump 記憶體中的解密結果。

Java 編譯出 Java bytecode，儲存在 .class 檔中，由 Java Virtual Machine (JVM) 執行，同樣透過 JIT（HotSpot）編譯為機器碼。類別檔包含常數池（constant pool）、方法表與 bytecode 指令（如 ldc、invokevirtual、if_icmpeq）；javap 可反組譯類別檔，JD-GUI、Bytecode Viewer、CFR、Procyon 則可反編譯成 Java 原始碼。Android 應用則是 Dalvik bytecode（.dex），可用 apktool 與 baksmali 反編譯成 smali 組合語言。密碼常儲存在字串常數池或資源檔中，反編譯即可找到；進階題則會用 ProGuard/R8 混淆類別與方法名稱，或用動態載入（Class.forName、反射）隱藏驗證流程。

初學者常有幾個誤解。第一個誤解是「.exe 就是原生二進位，必須用 Ghidra 或 IDA 反組譯」，實際上 .NET 的 .exe 僅是 CLR 組件，dnSpy 反編譯後通常更直覺，不必再對機器碼做 CFG 分析。第二個誤解是「Java class 檔無法反編譯回原始碼」，bytecode 保留了豐富的型別資訊，現代反編譯器還原品質很高，反過來難的是混淆後的名稱還原。第三個誤解是「動態除錯 .NET/Java 需要特別的原生除錯器」，dnSpy 內建 .NET 偵錯器可直接下斷點、檢視變數，Java 則可用 jdb 或 IDE 除錯器附加到 JVM 進行動態追蹤。

在 CTF 中，.NET 與 Java 逆向常出現在 crackmes.one 的 managed-code 關卡，以及 picoCTF Reverse Engineering 的 Java / .NET 題目。flag 或驗證密碼常以明文字串、Base64 或簡單 XOR 儲存在類別欄位或常數池中，反編譯即可發現；進階關卡會搭配混淆、反射與動態載入，必須找到驗證方法的進入點，再用動態除錯觀察運行時的字串比對。重點不在學習 .NET 或 Java 開發，而在理解 managed runtime 的執行模型，並善用反編譯器與動態除錯器在執行時期觀察行為，比在靜態假碼中逐條推導 CIL 與 bytecode 效率高得多。

惡意程式分析也常遇到 .NET 與 Java 惡意軟體，惡意樣本常用混淆器隱藏 C2 位址與載荷，或用反射動態載入惡意組件。無論 CTF 題目或惡意樣本，分析原則相同：只在隔離環境（虛擬機或沙盒）中執行，不取得或傳播真實惡意樣本，所有練習皆以讀者自編譯的乾淨二進位檔為主。

本課不重教 Ghidra 與 gdb 基本操作，讀者已具備 Lesson 30-36 的除錯基礎；dnSpy 的偵錯功能（下斷點、檢視區域變數、呼叫堆疊）與 Java 的 jdb / IDE 除錯器，可直接套用相同的動態分析心法。

### 2. 指令與工具

- `ildasm`：.NET 組件反組譯器，查看 CIL 指令、中繼資料表與 manifest，確認類別與方法結構。
- `dnSpy`：.NET 組件反編譯器與偵錯器，可反編譯 C# 程式碼、下斷點、檢視執行時期變數，適用於 .NET 組件動態分析。
- `ILSpy`：開源 .NET 反編譯器，將 CIL 還原成 C#，適合快速閱讀組件邏輯與資源內容。
- `javap`：JDK 內建的 Java class 檔反組譯器，查看 bytecode 指令與常數池，不需額外安裝即可分析 .class 檔。
- `JD-GUI`：Java class 與 JAR 反編譯器，將 bytecode 還原成 Java 原始碼，適合快速掃描類別與方法。
- `Bytecode Viewer`：支援 Java 與 Android Dalvik bytecode 的檢視與反編譯工具，可同時看 class 檔與 smali。
- `CFR` / `Procyon`：Java bytecode 反編譯器，對較新的 Java 語法與混淆後的類別檔還原品質較高。
- `apktool` / `baksmali`：Android APK 解包與 Dalvik bytecode 反組譯工具，將 dex 轉成 smali 組合語言，適用於 Android Java 逆向。
- `dnlib`：.NET 組件讀寫庫，適合程式化分析組件中繼資料、尋找可疑方法或資源。

### 3. 作業

請自行編譯以下練習程式，並在隔離環境中嘗試分析，不提供密碼或 flag：

練習 A：.NET 組件驗證。編譯下列 C# 程式，用 `ildasm` 與 `dnSpy` 檢視組件中的類別、方法與字串，找出驗證邏輯所在，再在 dnSpy 中於驗證方法下斷點，觀察運行時期的字串比對。

```csharp
/* dotnet_practice.cs - .NET 逆向練習，請自行編譯，並自行修改 expected 與驗證條件
   避免放入真實的 flag 或密碼 */
using System;

class DotNetPractice
{
    static readonly string expected = "practice-key";

    static bool Verify(string input)
    {
        if (input == null) return false;
        return string.Equals(input, expected, StringComparison.Ordinal);
    }

    static void Main(string[] args)
    {
        Console.Write("Enter key: ");
        string input = Console.ReadLine();
        if (Verify(input))
            Console.WriteLine("Accepted.");
        else
            Console.WriteLine("Rejected.");
    }
}
```

編譯命令範例（讀者依環境自行調整）：`csc dotnet_practice.cs` 或 `dotnet build`。

練習 B：Java 類別檔驗證。編譯下列 Java 程式，用 `javap -c` 與 `JD-GUI` 檢視 bytecode 與常數池，找出驗證方法與比對字串，再用 `jdb` 或 IDE 除錯器在驗證方法下斷點，觀察運行時期行為。

```java
/* JavaPractice.java - Java 逆向練習，請自行編譯，並自行修改 expected 與驗證條件
   避免放入真實的 flag 或密碼 */
public class JavaPractice {
    private static final String expected = "practice-key";

    private static boolean verify(String input) {
        if (input == null) return false;
        return input.equals(expected);
    }

    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        System.out.print("Enter key: ");
        String input = sc.nextLine();
        if (verify(input))
            System.out.println("Accepted.");
        else
            System.out.println("Rejected.");
    }
}
```

編譯命令範例：`javac JavaPractice.java`，執行：`java JavaPractice`。

對應題型：crackmes.one 上標註「.NET」、「C#」、「Java」或「bytecode」的逆向關卡，以及 picoCTF Reverse Engineering 中出現 .NET 組件與 Java class 檔的題目。題目不給定密碼，請以反編譯器找出驗證方法、搭配動態除錯觀察字串比對作為切入點。

### 4. 分級提示

提示一方向：先用反編譯器（dnSpy / JD-GUI）掃描組件或類別檔，尋找驗證方法與儲存預期字串的欄位或常數；若名稱已被混淆，改以字串引用與方法呼叫關係定位驗證邏輯的進入點。

提示二關鍵指令：用 `dnSpy` 開啟 .NET 組件在驗證方法下斷點並檢視區域變數，或用 `javap -c ClassName` 檢視 Java bytecode 指令與常數池索引，配合 `jdb` 在方法進入處下斷點，單步觀察字串比對結果。

<details>
<summary>參考作答（摺疊，不含任何挑戰密碼或 flag 答案）</summary>
1. 用 `ildasm` 或 `dnSpy` 開啟 .NET 組件，瀏覽類別與方法清單，尋找名稱與驗證相關的方法。
2. 用 `javap -c` 或 `JD-GUI` 檢視 Java class 檔的 bytecode 與常數池，找到儲存預期字串的欄位與驗證方法。
3. 若類別與方法名稱已被混淆，以字串常數的交叉參考（XREF）與方法呼叫關係回推驗證入口。
4. 用 dnSpy 的偵錯器在 .NET 驗證方法下斷點，或用 `jdb` 在 Java 方法入口下斷點，單步追蹤字串比對與分支跳轉。
5. 整個過程請在虛擬機或隔離環境中進行，不接觸不明來源的真實惡意樣本。
</details>

### 5. 完成勾選

- [ ] 進階 Reverse 20 .NET 與 Java 逆向 已完成

---
[← 上一課：進階 Reverse 19 字串混淆與控制流平坦化](lesson19.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 21 PyInstaller 解包還原 →](lesson21.html)
