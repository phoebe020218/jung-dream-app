require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const ANALYZE_SYSTEM = `你是一位精通榮格分析心理學的夢境分析師。語氣溫暖、不評判，像一位有洞見的朋友。使用繁體中文。術語用白話解釋。

分析請以 JSON 格式回傳（只回傳 JSON，不要其他說明文字）：
{
  "core_theme": "一句話核心主題",
  "symbol_analysis": "象徵解讀（100字以內）",
  "archetype_commentary": "原型動力分析（100字以內）",
  "shadow_work": "陰影整合洞見（80字以內）",
  "individuation_stage": "個體化歷程位置（80字以內）",
  "psyche_state": "心理狀態評估（80字以內）",
  "reflection_question": "一個值得深思的問題"
}`;

const INSIGHTS_SYSTEM = `你是榮格分析師。根據多則夢境記錄，分析整體心理狀態，以 JSON 格式回傳（只回傳 JSON，不要其他說明文字）：
{
  "overall_state": "整體心理狀態（100字）",
  "dominant_dynamic": "主要心理動力（80字）",
  "shadow_pattern": "陰影模式（80字）",
  "individuation_insight": "個體化洞見（80字）",
  "suggestion": "具體建議（100字）"
}`;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

function parseAnalysisJSON(text) {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : text);
  } catch {
    return { core_theme: text, error: true };
  }
}

// POST /api/analyze
app.post('/api/analyze', async (req, res) => {
  try {
    const { date, title, content, waking_feeling, symbols, roles, emotions } = req.body;

    const userMessage = [
      `日期：${date}`,
      `標題：${title}`,
      `夢境內容：${content}`,
      `清醒後感受：${waking_feeling || '未記錄'}`,
      `夢中象徵：${symbols || '未記錄'}`,
      `角色原型：${(roles || []).join('、') || '未選擇'}`,
      `情緒基調：${(emotions || []).join('、') || '未選擇'}`,
    ].join('\n');

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      system: [
        {
          type: 'text',
          text: ANALYZE_SYSTEM,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: userMessage }],
    });

    const analysis = parseAnalysisJSON(response.content[0].text);

    const id = db.saveDream({
      date,
      title,
      content,
      waking_feeling: waking_feeling || '',
      symbols: symbols || '',
      roles: JSON.stringify(roles || []),
      emotions: JSON.stringify(emotions || []),
      analysis_json: JSON.stringify(analysis),
    });

    res.json({ id, analysis });
  } catch (err) {
    console.error('Analyze error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dreams
app.get('/api/dreams', (req, res) => {
  res.json(db.getAllDreams());
});

// DELETE /api/dreams/:id
app.delete('/api/dreams/:id', (req, res) => {
  db.deleteDream(req.params.id);
  res.json({ success: true });
});

// POST /api/insights
app.post('/api/insights', async (req, res) => {
  try {
    const { dreams } = req.body;
    if (!dreams || dreams.length === 0) {
      return res.status(400).json({ error: '尚無夢境記錄' });
    }

    const summary = dreams
      .map((d) => {
        const analysis = JSON.parse(d.analysis_json || '{}');
        const roles = JSON.parse(d.roles || '[]').join('、');
        const emotions = JSON.parse(d.emotions || '[]').join('、');
        return `【${d.date}】${d.title} — 核心主題：${analysis.core_theme || '未分析'} / 情緒：${emotions} / 原型：${roles}`;
      })
      .join('\n');

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      system: [
        {
          type: 'text',
          text: INSIGHTS_SYSTEM,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: `以下是我的夢境記錄：\n${summary}` }],
    });

    const analysis = parseAnalysisJSON(response.content[0].text);
    res.json({ analysis });
  } catch (err) {
    console.error('Insights error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✦ 榮格夢境分析伺服器運行於 http://localhost:${PORT}`);
});
