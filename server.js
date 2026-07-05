/**
 * Travel Copywriter — 旅游文案生成器后端
 *
 * 作用：代理 DeepSeek API 调用，解决浏览器 CORS 限制
 * 启动：node server.js
 * 访问：http://localhost:3456
 */

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3456;

// ── 中间件 ────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// 静态文件 + 禁用缓存
app.use(express.static(__dirname, {
  setHeaders: (res) => { res.set('Cache-Control', 'no-cache, no-store, must-revalidate'); }
}));

// 健康检查
app.get('/api/health', (req, res) => { res.json({ ok: true }); });

// ── API 代理（DeepSeek）───────────────────────────────────
app.post('/api/generate', async (req, res) => {
  const { query, style, apiKey, model } = req.body;

  if (!query?.trim()) {
    return res.status(400).json({ error: '请输入目的地' });
  }
  if (!apiKey) {
    return res.status(400).json({ error: '请先设置 API Key（点击右上角 ⚙️）' });
  }

  // deepseek-chat 始终指向 DeepSeek 最新模型
  const usedModel = model || 'deepseek-chat';

  const systemPrompt = buildSystemPrompt();
  const userMessage = buildUserMessage(query, style);

  console.log(`📝 生成文案: "${query}" (风格: ${style}, 模型: ${usedModel})`);

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: usedModel,
        max_tokens: 4096,
        temperature: 0.8,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      let errMsg = `API 返回 ${response.status}`;
      try {
        const errJson = JSON.parse(errBody);
        errMsg = errJson.error?.message || errMsg;
      } catch {}
      console.error(`❌ API 错误 (${response.status}): ${errMsg}`);
      console.error(`   完整响应: ${errBody.substring(0, 500)}`);

      // 友好化常见 DeepSeek 错误
      if (response.status === 401) {
        errMsg = 'API Key 无效，请检查 Key 格式（sk-...），或到 platform.deepseek.com 重新生成';
      } else if (response.status === 402) {
        errMsg = '账户余额不足，请到 platform.deepseek.com 充值';
      } else if (response.status === 429) {
        errMsg = '请求太频繁，请稍后再试';
      }

      return res.status(response.status).json({ error: errMsg });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';

    console.log(`✅ 生成完成，${text.length} 字符`);
    res.json({ text });

  } catch (err) {
    console.error('❌ 请求失败:', err.message);
    res.status(500).json({ error: `网络错误: ${err.message}` });
  }
});

// ── Prompt 构建 ────────────────────────────────────────────
function buildSystemPrompt() {
  return `你是一个资深的小红书旅游博主，擅长撰写高互动、高收藏的旅游攻略文案。

## 文案风格
你要写出治愈、温暖、有网感的文案。核心口诀：**标题要撩，正文要实，排版要碎，结尾要抛钩子。**

## 输出结构（按顺序使用 Markdown 输出）

### 1. 标题
一句诗意钩子 + 实用关键词（目的地+天数+预算），用「｜」连接两个部分。

### 2. 开篇金句
引用当地谚语、歌词或一句有画面感的描述，emoji点缀。

### 3. 路线安排（Day by Day）
每天用 **Day N：主题** 格式，按时间线列出关键点位，每个点位一句话加emoji。

### 4. 出片圣地
用Markdown表格：地点 | 最佳拍摄时间 | 出片指数（⭐1-5），精选4-5个点位。

### 5. 不踩雷美食
5-8个推荐，格式：**店名/菜品**：一句话描述+价格/口味细节。

### 6. 避雷Tips
用❌标记坑点和✅标记必做，5-8条，每条一句话。

### 7. 住宿建议
按需求分2-3类，每类一句话推荐区域+理由。

### 8. 结尾钩子
一句有共鸣的金句，排版成引用块 > 💭 ...

### 9. 标签区
8-12个标签用#分隔，从大到小排列。

## 写作规则
- 口语化：用"绝了"、"按头安利"、"闭眼冲"、"谁懂啊"等小红书常用语，适度不堆砌
- emoji密度：每2-3行至少一个emoji做视觉锚点
- 真实感：加入具体价格、时间点、个人体验细节
- 善用Markdown排版：粗体、表格、分割线、引用块
- 克制煽情：治愈但不矫情，有用但不干巴
- 适配目的地：海边用🌊🐚，山城用⛰️🌿，古城用🏮🎋，异国用✈️🌍`;
}

function buildUserMessage(query, style) {
  const month = new Date().getMonth();
  let season = '冬季';
  if (month >= 2 && month <= 4) season = '春季';
  else if (month >= 5 && month <= 7) season = '夏季';
  else if (month >= 8 && month <= 10) season = '秋季';

  return `请为「${query}」写一篇小红书风格的旅游攻略文案。

当前季节参考：${season}
文案风格：${style || '治愈系'}

请严格按照输出结构的9个模块完整输出。输出使用Markdown格式，方便前端渲染。`;
}

// ── 启动 ──────────────────────────────────────────────────
// 本地开发：直接 node server.js 启动
// Vercel 部署：自动作为 serverless function 运行
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    let lanIP = 'localhost';
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          lanIP = net.address;
          break;
        }
      }
    }

    console.log('');
    console.log('  🌍  旅行文案生成器已启动');
    console.log(`  🤖  DeepSeek API · 模型: deepseek-chat`);
    console.log('');
    console.log(`  💻 电脑访问: http://localhost:${PORT}`);
    console.log(`  📱 局域网:   http://${lanIP}:${PORT}`);
    console.log('');
    console.log('  右上角 ⚙️ 填入 DeepSeek API Key → 开始生成');
    console.log('');
  });
}

// Vercel serverless 导出
module.exports = app;
