export interface TTSRequest {
  model: string
  text: string
  voice?: string
  style_prompt?: string
  speed?: number
  voice_sample?: string
  voice_description?: string
}

export interface TTSResponse {
  audio_chunks: Uint8Array[]
  duration?: number
}

const API_KEY = 'sk-c0vv4sdbfvgcpyy0sam7fiqbikz3347aawm91th5fls9ponq'
const API_URL = 'https://api.xiaomimimo.com/v1/chat/completions'

export async function synthesizeSpeech(
  request: TTSRequest,
  onProgress?: (chunk: Uint8Array) => void
): Promise<AudioBuffer> {
  // 构建消息数组
  const messages: Array<{ role: string; content: string }> = []
  
  // 对于音色设计模型，voice_description 需要作为 user 消息
  if (request.model === 'mimo-v2.5-tts-voicedesign' && request.voice_description) {
    messages.push({
      role: 'user',
      content: request.voice_description
    })
  }
  
  // 如果有风格提示且不是音色设计模型，添加到 user 消息
  if (request.style_prompt && request.model !== 'mimo-v2.5-tts-voicedesign') {
    messages.push({
      role: 'user',
      content: request.style_prompt
    })
  }
  
  // 文本内容放在 assistant 消息中
  messages.push({
    role: 'assistant',
    content: request.text
  })

  // 正确的请求格式 - 使用 audio 对象
  const audio: Record<string, string> = {
    format: 'mp3'
  }

  if (request.voice) {
    audio.voice = request.voice
  }

  if (request.voice_sample) {
    audio.voice = request.voice_sample.startsWith('data:') ? request.voice_sample : `data:audio/mpeg;base64,${request.voice_sample}`
  }

  const body: Record<string, unknown> = {
    model: request.model,
    messages,
    stream: false,
    audio
  }

  if (request.speed) {
    body.speed = request.speed
  }

  console.log('=== TTS API Request ===')
  console.log('URL:', API_URL)
  console.log('Body:', JSON.stringify(body, null, 2))

  // 模拟进度
  let progressInterval: number | null = null
  if (onProgress) {
    let progress = 0
    progressInterval = window.setInterval(() => {
      progress += 5
      if (progress <= 90) {
        onProgress(new Uint8Array(0))
      }
    }, 200)
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify(body)
    })

    console.log('Response status:', response.status)

    if (!response.ok) {
      const error = await response.text()
      console.error('API Error response:', error)
      throw new Error(`API Error: ${response.status} - ${error}`)
    }

    const result = await response.json()
    console.log('API Response:', JSON.stringify(result, null, 2).slice(0, 800))

    // 非流式响应：音频数据在 choices[0].message.audio.data
    if (result.choices?.[0]?.message?.audio?.data) {
      const base64Audio = result.choices[0].message.audio.data
      console.log('Audio data found, length:', base64Audio.length)
      
      const binaryString = atob(base64Audio)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }
      
      if (onProgress) {
        onProgress(bytes)
      }
      
      return createAudioBufferFromMP3(bytes)
    } else {
      console.error('Response structure:', JSON.stringify(result, null, 2))
      throw new Error('API 响应中没有找到音频数据')
    }
  } finally {
    if (progressInterval) {
      clearInterval(progressInterval)
    }
  }
}

// MP3 格式解析 - 使用 Web Audio API 解码
async function createAudioBufferFromMP3(mp3Bytes: Uint8Array): Promise<AudioBuffer> {
  const audioContext = new AudioContext()
  
  // 将 Uint8Array 转换为 ArrayBuffer
  const buffer = mp3Bytes.buffer as ArrayBuffer
  const arrayBuffer = buffer.slice(
    mp3Bytes.byteOffset,
    mp3Bytes.byteOffset + mp3Bytes.byteLength
  )
  
  try {
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
    return audioBuffer
  } catch (e) {
    throw new Error('MP3 解码失败，请检查音频数据格式')
  }
}

export const VOICE_OPTIONS = [
  { id: 'mimo_default', name: '默认音色', desc: 'MiMo 默认音色' },
  { id: '冰糖', name: '冰糖', desc: '温柔女声' },
  { id: '茉莉', name: '茉莉', desc: '活泼女声' },
  { id: '苏打', name: '苏打', desc: '沉稳男声' },
  { id: '白桦', name: '白桦', desc: '知性男声' },
  { id: 'Mia', name: 'Mia', desc: '英文女声' },
  { id: 'Chloe', name: 'Chloe', desc: '英文女声' },
  { id: 'Milo', name: 'Milo', desc: '英文男声' },
  { id: 'Dean', name: 'Dean', desc: '英文男声' }
]

export const MODEL_OPTIONS = [
  { id: 'mimo-v2.5-tts', name: '标准TTS', desc: '预置音色，支持唱歌' },
  { id: 'mimo-v2.5-tts-voicedesign', name: '音色设计', desc: '文本描述定制音色' },
  { id: 'mimo-v2.5-tts-voiceclone', name: '音色克隆', desc: '音频样本复刻音色' }
]

export const STYLE_PRESETS = [
  { id: 'default', name: '默认', prompt: '' },
  { id: 'cheerful', name: '轻快上扬', prompt: '用轻快上扬的语调，语速稍快，带着压抑不住的激动与小骄傲，声音明亮有活力。' },
  { id: 'calm', name: '沉稳平静', prompt: '用沉稳平静的语调，语速偏慢，声音低沉有力，带着历经沧桑后的从容与淡定。' },
  { id: 'excited', name: '兴奋激动', prompt: '用兴奋激动的语调，语速偏快，声音高亢明亮，语气中带着满满的自信与难以置信。' },
  { id: 'gentle', name: '温柔体贴', prompt: '用温柔体贴的语调，语速适中，声音柔和温暖，带着关心与理解的情感。' },
  { id: 'professional', name: '专业播报', prompt: '用专业严谨的语调，语速适中，声音清晰准确，带着权威感与可信度。' }
]
