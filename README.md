# 網路基礎 + Web 安全 + 逆向工程

從網路怎麼通，到 Web 漏洞怎麼打。一套自學型課程：文字講義配實戰挑戰，不用看影片，不用等人教，打開就能自己學。

## 這套課程在做什麼

多數資安入門課程不是太理論，就是直接丟工具叫你背指令。這套不一樣：先把網路和 Web 的運作原理講清楚，再用 OverTheWire 的 Bandit / Natas 挑戰逐關驗證，學完一課就動手破一關，概念和手感一起長。

- **有脈絡**：IP → DNS → TCP/UDP → Port → HTTP → Cookie → 漏洞，每一課都接著上一課，不跳步
- **自學設計**：每課講義後面有作業，卡住有分級提示（提示一、提示二），答案摺疊自己對，不貼挑戰密碼
- **文字優先**：講義和挑戰都是文字，隨查隨用，不用拖影片進度條

## 適合誰

- 想打 CTF、對 Web 安全有興趣，但不知道從哪開始的人
- 會一點 Linux 指令（`ls`、`cat`、`ssh`），想補齊網路和 Web 基礎的人
- 不想看長影片，喜歡讀講義＋動手破關的人

不需要資安背景。需要一台能跑 Linux 指令的電腦，和願意自己動手的耐心。

## 怎麼學

1. 照單元順序讀講義，一課一課來
2. 做每課後面的作業：概念驗證題在自己電腦上做，挑戰作業去 Bandit / Natas 破關
3. 卡住先看 `challenges/` 的分級提示，提示一不夠再看提示二，最後才展開答案對照

## 六單元總覽

| 單元 | 名稱 | 核心內容 | 對應挑戰 |
|------|------|----------|----------|
| Unit 1 | 網路怎麼通 | IP、子網路、DNS、TCP/UDP、Port | Bandit 13-17（網路段） |
| Unit 2 | Linux 指令補完 | 讀檔、find 權限、grep/base64/ROT13、SSH 金鑰、Git | Bandit 0-33 |
| Unit 3 | Web 怎麼運作 | HTTP、HTTPS/TLS、Cookie/Session、同源政策 | Natas 0-7 |
| Unit 4 | 工具實作 | curl、瀏覽器開發者工具、Burp Suite | Natas 8-13 |
| Unit 5 | Web 攻擊入門 | SQL injection、Session 攻擊、XSS、IDOR、SSRF | Natas 14-21、PortSwigger、picoCTF |
| Unit 6 | 進階 | 反序列化、逆向 Ghidra/組合語言 | Natas 22-33 |

## 進度勾選清單

複製這份清單到自己的筆記，學完一項勾一項：

- [ ] 第一單元：網路怎麼通
- [ ] 第二單元：Linux 指令補完（Bandit 0-33）
- [ ] 第三單元：Web 怎麼運作 + Natas 0-7
- [ ] 第四單元：工具實作 + Natas 8-13
- [ ] 第五單元：Web 攻擊入門
- [ ] 第六單元：進階

## 說明

挑戰平台為 [OverTheWire](https://overthewire.org/wargames/)（Bandit / Natas），免費公開。本課程只寫概念和分級提示，不公開任何關卡密碼或完整答案，請自己破關。所有技術只能用在練習平台和自己有權限的系統上。

## 授權

MITNC-1.0（MIT + NO CLAUDE），詳見 [LICENSE](LICENSE)。
