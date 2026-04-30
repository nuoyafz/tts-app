// AI 服务 - 调用真实的 AI API

import { config } from '../config'

export interface AIConfig {
  apiKey: string
  model: string
  apiUrl?: string
}

export interface AIResponse {
  content: string
  error?: string
}

// 获取存储的 AI 配置
export function getAIConfig(): AIConfig | null {
  // 优先使用配置文件中的默认值（确保使用正确的 API 地址）
  if (config.defaultApiKey) {
    return {
      apiKey: config.defaultApiKey,
      model: config.defaultModel || 'glm-5',
      apiUrl: config.defaultApiUrl
    }
  }
  
  // 如果配置文件没有，再检查 localStorage
  let apiKey = localStorage.getItem('mimo_api_key')
  let model = localStorage.getItem('mimo_model')
  let apiUrl = localStorage.getItem('mimo_api_url')
  
  if (!apiKey) {
    return null
  }
  
  return {
    apiKey,
    model: model || 'glm-5',
    apiUrl: apiUrl || undefined
  }
}

// 获取 TTS API 配置（用于语音合成）
export function getTtsConfig(): { apiKey: string; apiUrl: string } | null {
  // 先检查 localStorage
  let apiKey = localStorage.getItem('tts_api_key')
  let apiUrl = localStorage.getItem('tts_api_url')
  
  // 如果没有，使用配置文件中的默认值
  if (!apiKey && config.defaultTtsApiKey) {
    apiKey = config.defaultTtsApiKey
    apiUrl = apiUrl || config.defaultTtsApiUrl
  }
  
  if (!apiKey) {
    return null
  }
  
  return {
    apiKey,
    apiUrl: apiUrl || 'https://api.xiaomimimo.com/v1'
  }
}

// 智谱 AI GLM 调用
async function callZhipuAI(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model === 'custom' ? localStorage.getItem('mimo_custom_model') || 'glm-4' : config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      const error = await response.json()
      return { content: '', error: `API 错误：${error.error?.message || response.statusText}` }
    }
    
    const data = await response.json()
    return { content: data.choices?.[0]?.message?.content || '' }
  } catch (error) {
    return { content: '', error: `请求失败：${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// 阿里云通义千问调用（使用 OpenAI 兼容格式）
async function callQwenAI(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model === 'custom' ? localStorage.getItem('mimo_custom_model') || 'qwen-turbo' : config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      const error = await response.json()
      return { content: '', error: `API 错误：${error.error?.message || response.statusText}` }
    }
    
    const data = await response.json()
    return { content: data.choices?.[0]?.message?.content || '' }
  } catch (error) {
    return { content: '', error: `请求失败：${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// DeepSeek 调用
async function callDeepSeekAI(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model === 'custom' ? localStorage.getItem('mimo_custom_model') || 'deepseek-chat' : config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      const error = await response.json()
      return { content: '', error: `API 错误：${error.error?.message || response.statusText}` }
    }
    
    const data = await response.json()
    return { content: data.choices?.[0]?.message?.content || '' }
  } catch (error) {
    return { content: '', error: `请求失败：${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// 百度文心一言调用
async function callBaiduAI(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    const response = await fetch('https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model === 'custom' ? localStorage.getItem('mimo_custom_model') || 'ernie-bot' : config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      const error = await response.json()
      return { content: '', error: `API 错误：${error.error_msg || response.statusText}` }
    }
    
    const data = await response.json()
    return { content: data.result || '' }
  } catch (error) {
    return { content: '', error: `请求失败：${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// 腾讯混元调用
async function callTencentAI(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    const response = await fetch('https://hunyuan.tencentcloudapi.com/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model === 'custom' ? localStorage.getItem('mimo_custom_model') || 'hunyuan-lite' : config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      const error = await response.json()
      return { content: '', error: `API 错误：${error.Response?.Error?.Message || response.statusText}` }
    }
    
    const data = await response.json()
    return { content: data.Response?.Choices?.[0]?.Message?.Content || '' }
  } catch (error) {
    return { content: '', error: `请求失败：${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// OpenAI 格式调用（通用）
async function callOpenAICompatible(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    const baseUrl = config.apiUrl || 'https://api.openai.com/v1'
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model === 'custom' ? localStorage.getItem('mimo_custom_model') || 'gpt-3.5-turbo' : config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      const error = await response.json()
      return { content: '', error: `API 错误：${error.error?.message || response.statusText}` }
    }
    
    const data = await response.json()
    return { content: data.choices?.[0]?.message?.content || '' }
  } catch (error) {
    return { content: '', error: `请求失败：${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// 根据模型选择对应的 API
export async function callAI(prompt: string, config?: AIConfig): Promise<AIResponse> {
  const aiConfig = config || getAIConfig()
  
  if (!aiConfig || !aiConfig.apiKey) {
    return { content: '', error: '请先配置 AI API Key' }
  }
  
  const model = aiConfig.model.toLowerCase()
  
  // 根据模型前缀判断使用哪个 API
  if (model.startsWith('glm') || model.includes('zhipu') || model.includes('智谱')) {
    return callZhipuAI(prompt, aiConfig)
  } else if (model.startsWith('qwen') || model.includes('千问') || model.includes('通义')) {
    return callQwenAI(prompt, aiConfig)
  } else if (model.startsWith('deepseek')) {
    return callDeepSeekAI(prompt, aiConfig)
  } else if (model.startsWith('ernie') || model.includes('文心')) {
    return callBaiduAI(prompt, aiConfig)
  } else if (model.startsWith('hunyuan') || model.includes('混元')) {
    return callTencentAI(prompt, aiConfig)
  } else {
    // 默认使用 OpenAI 兼容格式
    return callOpenAICompatible(prompt, aiConfig)
  }
}

// AI 文本优化
export async function optimizeText(text: string): Promise<AIResponse> {
  const prompt = `你是一位专业的语音合成文本优化专家。请对以下文本进行深度优化，使其更适合语音合成朗读。

【优化要求】
1. **修正错误**：纠正语法错误、错别字、标点符号使用不当
2. **优化表达**：改善不通顺的句子，使表达更流畅自然
3. **增强节奏**：调整句子长短，添加适当的停顿标记（逗号、句号、顿号等）
4. **情感标注**：如有需要，在关键词前添加情感提示（如：[轻声]、[强调]、[缓慢]）
5. **数字处理**：将阿拉伯数字转换为中文读法（如：123 → 一百二十三）
6. **保持原意**：不改变原文的核心意思和信息

【输出格式】
直接返回优化后的文本，不要任何解释和说明。

【原文】
${text}

【优化后】`

  return callAI(prompt)
}

// AI 风格识别
export async function analyzeStyle(text: string): Promise<AIResponse> {
  const prompt = `请分析以下文本的情感特征和适合的朗读风格。要求：
1. 分析文本的情感倾向（如：开心、悲伤、激动、平静等）
2. 推荐适合的语速（快/中/慢）
3. 推荐适合的语调（上扬/平稳/下沉）
4. 推荐适合的语音风格描述

返回格式：
【情感分析】xxx
【推荐语速】xxx
【推荐语调】xxx
【风格描述】xxx

文本：
${text}`

  return callAI(prompt)
}

// 鸿蒙识别 - 根据文本推荐音色
export async function analyzeVoiceForText(text: string): Promise<AIResponse> {
  const prompt = `请根据以下文本内容，推荐最适合的音色描述。要求：
1. 分析文本的主题和情感
2. 推荐适合的音色类型（如：温柔女声、沉稳男声、活泼童声等）
3. 描述音色的具体特征（如：语速、语调、音色特点）
4. 给出适合的使用场景

返回格式：
【推荐音色】xxx
【音色特征】xxx
【适合场景】xxx

文本：
${text}`

  return callAI(prompt)
}

// 生成唱歌风格描述
export async function generateSingingStyle(emotions: string[]): Promise<AIResponse> {
  const emotionStr = emotions.join('、')
  const prompt = `请为以下情感标签生成一段详细的唱歌风格描述，用于语音合成：

情感标签：${emotionStr}

要求：
1. 描述如何通过声音表达这些情感
2. 给出具体的演唱技巧建议
3. 描述音色和语调的特点
4. 控制在 100 字以内

风格描述：`

  return callAI(prompt)
}

// AI 智能推荐模板
export async function recommendTemplate(topic: string): Promise<AIResponse> {
  const prompt = `你是一位演示文稿设计专家。请根据以下主题，推荐最适合的 PPT 模板类型。

可选模板：
1. basic-science（基础科普）- 适合解释科学概念和原理，风格简洁清晰
2. knowledge-graph（知识图谱）- 适合展示知识关系和架构，风格专业严谨
3. cyber-tech（科技前沿）- 适合科技话题，风格现代前卫
4. elegant-education（优雅教育）- 适合温和的教学风格，风格优雅人文

【要求】
1. 分析主题的内容类型和受众
2. 推荐最适合的模板 ID
3. 简要说明推荐理由

【输出格式】
严格返回 JSON 格式：
{
  "templateId": "模板 ID",
  "reason": "推荐理由（30 字以内）"
}

【主题】
${topic}`

  return callAI(prompt)
}

// AI 智能推荐音色
export async function recommendVoice(topic: string, content?: string): Promise<AIResponse> {
  const contentHint = content ? `\n内容概要：${content.substring(0, 200)}` : ''
  
  const prompt = `你是一位语音合成专家。请根据以下主题，推荐最适合的配音音色。

可选音色：
1. 冰糖 - 温暖女声，适合亲切、温和的科普内容
2. 茉莉 - 活泼女声，适合轻松、有趣的内容
3. 苏打 - 沉稳男声，适合严肃、专业的内容
4. 白桦 - 知性男声，适合深度、学术的内容

【要求】
1. 分析主题的情感基调和内容类型
2. 推荐最适合的音色 ID
3. 简要说明推荐理由

【输出格式】
严格返回 JSON 格式：
{
  "voiceId": "音色 ID",
  "reason": "推荐理由（30 字以内）"
}

【主题】${topic}${contentHint}`

  return callAI(prompt)
}

// AI 生成 PPT 内容结构
export async function generatePPTFromTopic(topic: string, content?: string, template?: string): Promise<AIResponse> {
  const contentHint = content ? `参考以下内容：\n${content}` : ''
  const templateHint = template ? `推荐使用模板：${template}` : ''
  
  const prompt = `你是一位专业的科普内容策划师和演示文稿设计专家。请根据用户提供的主题，自动生成一套完整的 PPT 内容结构。

${contentHint}
${templateHint}

【要求】
1. 生成 6 页幻灯片：封面页、目录页、核心内容页（3 页）、感谢页
2. 每页必须包含：类型 (type)、标题 (title)、副标题 (subtitle 可选)、要点 (content 数组)、逐字稿 (script)、时长 (duration 秒)
3. 逐字稿要求：
   - 口语化表达，适合语音合成朗读
   - 长度控制在 80-200 字（约 15-30 秒朗读时间）
   - 包含自然的停顿和过渡
   - 结构完整：有开场、主体、过渡
4. 时长合理分配：封面 6 秒、目录 8 秒、内容页 10-15 秒、感谢页 5 秒
5. 内容要有深度但通俗易懂

【幻灯片类型可选值】
- cover: 封面页（标题 + 副标题，无内容列表）
- toc: 目录页（内容列表为各章节标题）
- bullets: 要点页（3-5 个核心要点）
- stat-highlight: 数据高亮页（标题为关键数据，副标题为解读）
- two-column: 双栏对比页（6 个要点分两组）
- thanks: 感谢页（仅标题和副标题）

【输出格式】
严格返回 JSON 格式，不要其他任何解释。格式如下：
{
  "title": "演示文稿主标题",
  "slides": [
    {
      "type": "cover",
      "title": "页面标题",
      "subtitle": "副标题",
      "content": [],
      "script": "逐字稿内容...",
      "duration": 6
    }
  ]
}

【主题】
${topic}`

  return callAI(prompt)
}

// AI 为单页幻灯片生成逐字稿
export async function generateSlideScript(slideType: string, title: string, content: string[]): Promise<AIResponse> {
  const contentStr = content.join('\n')
  
  const prompt = `请为以下幻灯片生成一段逐字演讲稿，用于语音合成朗读。

幻灯片类型：${slideType}
标题：${title}
要点：
${contentStr}

【要求】
1. 口语化表达，自然流畅
2. 长度 80-200 字（约 15-30 秒朗读时间）
3. 包含自然的停顿和过渡语
4. 有开场引导和结尾过渡
5. 不要用 Markdown 格式
6. 直接返回演讲稿文本，不要其他内容`

  return callAI(prompt)
}
