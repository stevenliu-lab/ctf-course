# CTF 自學課程：基礎到專家

一套完整的資安自學課程：文字講義配實戰挑戰，不用看影片，不用等人教，打開就能自己學。

課程分四套難度——**基礎、中階、進階、專家**——每一套都涵蓋六大類：
Web、Reverse（逆向）、Pwn、Crypto、Forensics（鑑識）、Misc。
每一套都是完整結構：讀完一套，該難度該類別的東西都齊了。

線上閱讀：https://stevenliu-lab.github.io/ctf-course/

## 怎麼學

1. 從基礎套照順序讀，一課一課來
2. 每課後面有作業：概念驗證題在自己電腦上做，挑戰作業去 Bandit / Natas /
   PortSwigger / picoCTF / crackmes.one 破關
3. 卡住先看分級提示（提示一方向、提示二關鍵指令），最後才展開摺疊答案對照
4. 基礎讀完選一個類別專精，照中階 → 進階 → 專家往上讀

## 代號規則

中階以上用「類別字母 + 三位數字」：R=Reverse、W=Web、P=Pwn、C=Crypto、
F=Forensics、M=Misc；百位數是套（1=中階、2=進階、3=專家），後兩位是課號。
例：R121 = 中階 Reverse 第 21 課。基礎套照舊用 Lesson 編號。

## 四套總覽

| 套 | 程度對照 | 內容 |
|----|----------|------|
| 基礎 | picoCTF Easy、eJPT / Security+ 入門 | 56 課：網路、Linux、Web、工具、攻擊入門、六大類入門 |
| 中階 | picoCTF Medium、OSCP 入門 / eCPPT | 六類各一面，Reverse 34 課先行 |
| 進階 | picoCTF Hard、OSED / OSEE | kernel、韌體、反作弊、heap 全套、格攻擊等 |
| 專家 | 研究級 | 0day 挖掘、fuzzing、硬體攻擊、寫工具與發表 |

完整結構與各套目錄連結見 [STRUCTURE.md](STRUCTURE.md)。

## 適合誰

- 想打 CTF 或走資安，不知道從哪開始的人
- 不想看長影片，喜歡讀講義＋動手破關的人
- 不需要資安背景；需要一台能跑 Linux 指令的電腦

## 規則

- 講義不放挑戰密碼與 flag 答案，提示分級、答案摺疊
- 所有練習都在練習場或自己的環境做；未授權測試真網站是犯法

## 授權

MITNC-1.0，見 [LICENSE](LICENSE)。
