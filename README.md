# 榮格夢境分析 · Jungian Dream Analysis

一個以榮格分析心理學為核心的全端夢境記錄與分析應用，結合 Anthropic Claude API 提供深度心理洞察。

## 功能特色

- **記錄夢境** — 角色原型多選、情緒標記、象徵輸入
- **AI 分析** — 呼叫 Claude 進行象徵解讀、原型動力、陰影整合等榮格式分析
- **夢境日誌** — 完整記錄查閱與管理
- **心理洞察** — 情緒／原型頻率圖表、整體心理狀態分析
- **宇宙夢境 UI** — 流星星空、毛玻璃卡片、漸層動畫

## 本地啟動

### 1. 安裝 Node.js

需要 Node.js 18 以上版本：https://nodejs.org

### 2. 安裝相依套件

```bash
npm install
```

### 3. 設定環境變數

```bash
cp .env.example .env
```

編輯 `.env`，填入你的 Anthropic API Key：

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
PORT=3000
```

取得 API Key：https://console.anthropic.com/

### 4. 啟動伺服器

```bash
npm start
```

開啟瀏覽器前往 **http://localhost:3000**

開發模式（自動重啟）：

```bash
npm run dev
```

---

## 部署到 Railway

### 方法一：從 GitHub 部署

1. 將專案推送到 GitHub
2. 前往 [railway.app](https://railway.app) 並登入
3. 點選 **New Project → Deploy from GitHub repo**
4. 選擇你的 repository
5. Railway 會自動偵測 Node.js 並執行 `npm start`
6. 進入 **Variables** 分頁，新增：
   - `ANTHROPIC_API_KEY` = 你的 API Key
7. 部署完成後，點選 **Generate Domain** 取得公開網址

### 方法二：Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway variables set ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
railway domain
```

### ⚠️ 關於資料庫持久性

本專案使用 SQLite（`dreams.db` 檔案）。Railway 預設的容器是**無狀態**的，重新部署會清除資料庫。

如需持久儲存，有兩個方案：

**方案 A（推薦）— Railway Volume**

在 Railway 專案中新增 Volume，掛載到 `/app`，SQLite 資料就會持久保存。

**方案 B — 遷移到 Railway PostgreSQL**

在 Railway 新增 PostgreSQL 外掛，並將 `database.js` 改用 `pg` 套件連接。

---

## 專案結構

```
.
├── server.js       # Express 後端，API 路由，Anthropic 整合
├── database.js     # SQLite 資料庫封裝（better-sqlite3）
├── public/
│   ├── index.html  # 前端頁面（三個 Tab）
│   ├── style.css   # 宇宙風格 CSS，動畫與毛玻璃效果
│   └── app.js      # 前端邏輯
├── .env.example    # 環境變數範例
├── package.json
└── README.md
```

## 技術棧

| 層級 | 技術 |
|------|------|
| 後端 | Node.js + Express |
| AI   | Anthropic Claude API（claude-sonnet-4-20250514）|
| 資料庫 | SQLite（better-sqlite3） |
| 前端 | 原生 HTML / CSS / JavaScript |
| 字型 | Cormorant Garamond + Noto Sans TC |
