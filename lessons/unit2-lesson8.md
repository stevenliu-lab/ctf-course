---
layout: page
title: "Lesson 13：Git 基礎操作（Bandit 27-32）"
---


## 概念講解
Git 像是「儲存點機器」，紀錄每一次檔案修改的版本。`git clone` 是下載別人的專案（像複製一整套存檔），`git log` 是查看歷史紀錄（像翻看舊存檔列表），`branch` 是平行宇宙（同時發展不同方向），`tag` 是給重要版本標記名稱（像把關鍵存檔命名為「最終版」）。

## Arch Linux 指令範例
```bash
git clone https://example.com/repo.git
git log
git branch
git tag
git show <tag-or-commit>
git checkout <branch-or-commit>
```

## 作業

### 概念驗證題
Q1. `git log` 的主要用途是什麼？
A. 下載程式碼　B. 查看提交歷史紀錄　C. 刪除分支　D. 建立新標記

Q2. `git tag` 用來做什麼？

### Bandit 關卡挑戰
完成 Bandit 27 到 Bandit 32，練習 git clone、查看 history/branch/tag，並從 Git 儲存庫中找出下一關密碼。

## 分級提示
提示一：`git log` 顯示歷史提交；`git branch` 列出分支；`git tag` 列出標記；`git show` 可檢視特定版本的內容。
提示二：密碼可能隱藏在舊的提交、某個分支或標記裡，不一定在目前的最新版本中。

<details><summary>參考解答（點擊展開，不含 Bandit 密碼）</summary>
Q1 答案：B。查看提交歷史紀錄。
Q2 答案：給特定的提交（commit）打標記名稱，方便以後參考重要版本。
Bandit 提示：本處不寫出 Bandit 密碼。若卡住，用 `git log`、`git branch`、`git tag` 遍歷所有版本與分支，並用 `git show` 檢視可疑版本內容。
</details>

---

[← 上一課：Lesson 12 逃脫受限 shell](unit2-lesson7.html) | [回課程目錄](../index.html) | [下一課：Lesson 14 shell escape 脫出受限環境 →](unit2-lesson9.html)
