// Express后端 - 代理通义千问API
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const DASHSCOPE_API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const API_KEY = process.env.DASHSCOPE_API_KEY;

const SCENE_PROMPTS = {
    emotion: `你是一位情绪敏感、容易激动的员工。你刚被降职，心情低落，对领导有怨气。
回复要求：第一人称，真实语气，2-4句话，末尾用 [情绪:+N] 或 [情绪:-N] 标记情绪变化`,

    behavior: `你是一位8年资历老员工，抵触新政策。
回复要求：第一人称，固执语气，2-4句话，末尾用 [情绪:+N] 或 [情绪:-N] 标记`,

    b_client: `你是企业采购负责人，考虑采购体检服务。
回复要求：第一人称，理性强势，2-4句话，末尾用 [情绪:+N] 或 [情绪:-N] 标记`,

    c_client: `你是投诉客户，体检经历不愉快。
回复要求：第一人称，急躁情绪化，2-4句话，末尾用 [情绪:+N] 或 [情绪:-N] 标记`
};

app.post('/api/chat', async (req, res) => {
    try {
        const { messages, sceneType = 'emotion' } = req.body;

        const systemPrompt = SCENE_PROMPTS[sceneType] || SCENE_PROMPTS.emotion;

        const response = await fetch(DASHSCOPE_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'qwen-plus',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: '开始角色扮演。准备好了吗？' },
                    ...messages.slice(-5)
                ],
                temperature: 0.8,
                max_tokens: 200
            })
        });

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || '抱歉，我暂时无法回应。';

        // 解析情绪变化
        const emotionMatch = content.match(/\[情绪:([+-]?\d+)\]/);
        const emotionChange = emotionMatch ? parseInt(emotionMatch[1]) : 0;
        const cleanContent = content.replace(/\[情绪:[+-]?\d+\]/, '').trim();

        res.json({
            content: cleanContent,
            emotionChange: emotionChange,
            success: true
        });

    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({
            error: error.message,
            success: false
        });
    }
});

app.get('/', (req, res) => {
    res.send('销售培训AI API代理服务运行中');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
