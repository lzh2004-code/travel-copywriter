# 🌍 旅行文案生成器 · Travel Copywriter

输入目的地，AI 为你写出小红书爆款旅游攻略文案。

---

## ✨ 特性

- 🖼️ **8 张著名景点摄影背景**自动轮播，视觉冲击力拉满
- ✍️ **打字机逐字渲染** —— AI 返回后逐字"打"出来，丝滑体验
- 📝 **小红书 9 模块结构**：标题 → 开篇 → 路线 → 出片地 → 美食 → Tips → 住宿 → 金句 → 标签
- 🎨 **6 种文案风格**：治愈系 / 特种兵 / 躺平度假 / 亲子 / 情侣 / 一人游
- 📋 **一键复制全文**，直接粘贴到小红书发布
- 🔒 **API Key 存浏览器本地**，后端不存储，仅代理转发
- 📱 **响应式设计**，手机/平板/桌面全适配

---

## 🚀 快速开始

### 本地运行（2 步）

```bash
# 1. 安装依赖
cd travel-copywriter
npm install

# 2. 启动服务
npm start
```

浏览器打开 **http://localhost:3456**，点击右上角 ⚙️ 填入 [Anthropic API Key](https://console.anthropic.com/)，即可使用。

### 部署到线上

```bash
# Vercel 部署（推荐）
npm i -g vercel
cd travel-copywriter && vercel
```

> 💡 线上部署时，需要把 `server.js` 作为入口。Vercel 会自动识别 Express 项目。

---

## 🏗️ 架构说明

```
浏览器 (index.html)
    │  POST /api/generate { query, style, apiKey }
    ▼
Node.js 后端 (server.js)
    │  POST https://api.anthropic.com/v1/messages
    ▼
Anthropic Claude API
    │  返回文案
    ▼
前端打字机逐字渲染
```

**为什么需要后端？** 浏览器直接调用 Anthropic API 会被 CORS 策略拦截。后端作为代理转发请求，彻底解决跨域问题。

---

## 🎯 使用技巧

| 搜索示例 | 效果 |
|----------|------|
| `大理 3天2夜` | 默认治愈系风格 |
| `重庆 2天 特种兵` | 高强度打卡路线 |
| `京都 4天 秋天红叶` | 季节+目的地精确匹配 |
| `三亚 5天 亲子` | 亲子友好路线 |

---

## 🔑 获取 API Key

1. 访问 [console.anthropic.com](https://console.anthropic.com/)
2. 注册/登录 Anthropic 账号
3. 进入 **API Keys** 页面
4. 点击 **Create Key**，复制密钥（`sk-ant-api03-...`）
5. 粘贴到网页的 ⚙️ 设置中

---

## 📁 文件结构

```
travel-copywriter/
├── index.html      # 前端页面（UI、动画、渲染）
├── server.js       # 后端代理（Express、API 转发）
├── package.json    # 依赖配置
└── README.md       # 本文件
```

---

🤖 由 [Claude Code](https://claude.com/claude-code) 生成
