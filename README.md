# 貨銀大冒險

貨幣銀行學期末考刷題小遊戲，像素闖關風，附 loading 畫面、音效與原創鋼琴配樂。

- 範圍：第四章第 31 題到第七章最後一題，共 270 題
- 可選單章、自選幾章或四章混合，每題計時
- 每一章都能自訂題號範圍，例如第五章第 25 到 35 題
- 角色 Gloria 會在旁邊看你作答：作答後會衝到你面前，答對比讚稱讚你，每連對 3 題跳起來頂金幣磚塊，答錯把手上的麵包丟過來
- 答題後顯示解析，結束後列出要加強的主題與講義頁碼
- 測驗紀錄保存每一輪的分數與錯題內容，可以直接重做那一輪的錯題
- 重做過的題目會更換選項順序，正確答案也會換位置
- 作答紀錄只存在自己的瀏覽器裡

## 檔案

- `index.html`、`app.js`、`scene.js`、`audio.js`、`questions.json`、`piano.mp4`、`g-idle.webp`、`g-near.webp`、`g-act.webp`、`g-bread.webp`：網頁版，不需要安裝或編譯
- `MoneyQuest/`：iPhone App 專案，用 Xcode 開啟 `MoneyQuest.xcodeproj`

## 素材

鋼琴錄音取自 [Salamander Grand Piano](https://sfzinstruments.github.io/pianos/salamander)，作者 Alexander Holm，授權 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。`piano.mp4` 經過剪短、調整音量並合併成單一檔案。配樂旋律為原創。
