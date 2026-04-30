import { useState, useRef, useCallback, useEffect } from 'react'
import {
  Play, Pause, Square, Upload, Mic, Trash2, Info,
  Sparkles, Type, SlidersHorizontal, Wand2, Brain, Shuffle, Music2, Download, Clock, Star, X, Video
} from 'lucide-react'
import { motion, AnimatePresence, useSpring } from 'framer-motion'
import { synthesizeSpeech, VOICE_OPTIONS, MODEL_OPTIONS, STYLE_PRESETS } from './services/tts'
import { optimizeText, analyzeStyle, analyzeVoiceForText, getAIConfig } from './services/ai'
import { config } from './config'
import { ImageCarousel } from './components/ImageCarousel'
import { ApiConfig } from './components/ApiConfig'
import { AiEnhancements } from './components/AiEnhancements'
import { RoseVineDecoration } from './components/RoseVineDecoration'
import { ScienceVideoGenerator } from './components/ScienceVideoGenerator'
import './App.css'

// 预设模板
const PRESET_TEMPLATES = [
  {
    id: 'news',
    name: '新闻播报',
    desc: '沉稳男声，语速适中',
    icon: '📰',
    settings: {
      model: 'mimo-v2.5-tts',
      voice: '苏打',
      speed: 1.0,
      stylePrompt: '专业播报风格：语速清晰平稳，语调庄重专业'
    }
  },
  {
    id: 'story',
    name: '讲故事',
    desc: '温柔女声，语速缓慢',
    icon: '📖',
    settings: {
      model: 'mimo-v2.5-tts',
      voice: '冰糖',
      speed: 0.9,
      stylePrompt: '温暖治愈风格：语速缓慢，语调温柔舒缓'
    }
  },
  {
    id: 'kids',
    name: '儿童教育',
    desc: '活泼童声，语速轻快',
    icon: '🎈',
    settings: {
      model: 'mimo-v2.5-tts',
      voice: '茉莉',
      speed: 1.1,
      stylePrompt: '活泼欢快风格：语速轻快，语调上扬'
    }
  },
  {
    id: 'podcast',
    name: '播客解说',
    desc: '知性声音，自然流畅',
    icon: '🎙️',
    settings: {
      model: 'mimo-v2.5-tts',
      voice: '白桦',
      speed: 1.0,
      stylePrompt: '自然叙述风格：语速适中，语调自然流畅'
    }
  }
]

// 历史记录类型
interface HistoryItem {
  id: string
  text: string
  model: string
  voice: string
  speed: number
  timestamp: number
}

// 热门音色模板
const VOICE_TEMPLATES = [
  { id: 'gentle_girl', name: '温柔少女', desc: '甜美温柔的年轻女声，适合有声书和情感类内容' },
  { id: 'mature_man', name: '成熟男声', desc: '沉稳磁性的中年男声，适合新闻播报和商业讲解' },
  { id: 'lively_girl', name: '活泼女生', desc: '充满活力的年轻女声，适合动画和娱乐内容' },
  { id: 'scholar', name: '知性学者', desc: '温文尔雅的知识分子声音，适合科普和教育' },
  { id: 'storyteller', name: '故事讲述者', desc: '富有感染力的叙事声音，适合讲故事和播客' },
  { id: 'host', name: '主持人', desc: '专业播音腔调，适合正式场合和节目主持' },
  { id: 'kid', name: '可爱童声', desc: '天真烂漫的儿童声音，适合儿童内容和教育' },
  { id: 'elder', name: '慈祥长者', desc: '温和慈祥的老年声音，适合智慧分享和故事' }
]

// 唱歌风格标签选项
const SINGING_TAGS = {
  emotion: [
    { id: 'happy', name: '开心', tag: '开心' },
    { id: 'sad', name: '悲伤', tag: '悲伤' },
    { id: 'angry', name: '愤怒', tag: '愤怒' },
    { id: 'fear', name: '恐惧', tag: '恐惧' },
    { id: 'surprised', name: '惊讶', tag: '惊讶' },
    { id: 'excited', name: '兴奋', tag: '兴奋' },
    { id: 'grievance', name: '委屈', tag: '委屈' },
    { id: 'calm', name: '平静', tag: '平静' },
    { id: 'indifferent', name: '冷漠', tag: '冷漠' }
  ],
  complexEmotion: [
    { id: 'disappointed', name: '怅然', tag: '怅然' },
    { id: 'relieved', name: '欣慰', tag: '欣慰' },
    { id: 'helpless', name: '无奈', tag: '无奈' },
    { id: 'guilty', name: '愧疚', tag: '愧疚' },
    { id: 'letgo', name: '释然', tag: '释然' },
    { id: 'jealous', name: '嫉妒', tag: '嫉妒' },
    { id: 'bored', name: '厌倦', tag: '厌倦' },
    { id: 'anxious', name: '忐忑', tag: '忐忑' },
    { id: 'emotional', name: '动情', tag: '动情' }
  ],
  tone: [
    { id: 'gentle', name: '温柔', tag: '温柔' },
    { id: 'cold', name: '高冷', tag: '高冷' },
    { id: 'lively', name: '活泼', tag: '活泼' },
    { id: 'serious', name: '严肃', tag: '严肃' },
    { id: 'lazy', name: '慵懒', tag: '慵懒' },
    { id: 'playful', name: '俏皮', tag: '俏皮' },
    { id: 'deep', name: '深沉', tag: '深沉' },
    { id: 'capable', name: '干练', tag: '干练' },
    { id: 'sharp', name: '凌厉', tag: '凌厉' }
  ],
  voice: [
    { id: 'magnetic', name: '磁性', tag: '磁性' },
    { id: 'mellow', name: '醇厚', tag: '醇厚' },
    { id: 'clear', name: '清亮', tag: '清亮' },
    { id: 'ethereal', name: '空灵', tag: '空灵' },
    { id: 'childish', name: '稚嫩', tag: '稚嫩' },
    { id: 'old', name: '苍老', tag: '苍老' },
    { id: 'sweet', name: '甜美', tag: '甜美' },
    { id: 'hoarse', name: '沙哑', tag: '沙哑' },
    { id: 'elegant', name: '醇雅', tag: '醇雅' }
  ]
}

function App() {
  const [text, setText] = useState('')
  const [stylePrompt, setStylePrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('mimo-v2.5-tts')
  const [selectedVoice, setSelectedVoice] = useState('mimo_default')
  const [selectedStyle, setSelectedStyle] = useState('default')
  const [speed, setSpeed] = useState(1.0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [voiceSample, setVoiceSample] = useState<string | null>(null)
  const [voiceSampleName, setVoiceSampleName] = useState('')
  const [voiceDescription, setVoiceDescription] = useState('')
  const [isAiOptimizing, setIsAiOptimizing] = useState(false)
  const [isVoiceAnalyzing, setIsVoiceAnalyzing] = useState(false)
  const [isStyleAnalyzing, setIsStyleAnalyzing] = useState(false)
  const [isSingingMode, setIsSingingMode] = useState(false)
  const [showVoiceTemplates, setShowVoiceTemplates] = useState(false)
  const [selectedSingingTags, setSelectedSingingTags] = useState<string[]>([])
  const [showSingingTags, setShowSingingTags] = useState(false)
  const [showPresets, setShowPresets] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showScienceGenerator, setShowScienceGenerator] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [savedVoiceSamples, setSavedVoiceSamples] = useState<Array<{id: string, name: string, data: string}>>([])
  const [showSampleNameInput, setShowSampleNameInput] = useState(false)
  const [sampleNameInput, setSampleNameInput] = useState('')
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // 初始化 - 从 config.ts 和 localStorage 加载配置
  useEffect(() => {
    // 从配置文件加载默认值
    if (config.defaultApiKey && !localStorage.getItem('mimo_api_key')) {
      localStorage.setItem('mimo_api_key', config.defaultApiKey)
    }
    if (config.defaultModel && !localStorage.getItem('mimo_model')) {
      localStorage.setItem('mimo_model', config.defaultModel)
    }
    if (config.defaultApiUrl && !localStorage.getItem('mimo_api_url')) {
      localStorage.setItem('mimo_api_url', config.defaultApiUrl)
    }
    if (config.defaultCustomModelId && !localStorage.getItem('mimo_custom_model')) {
      localStorage.setItem('mimo_custom_model', config.defaultCustomModelId)
    }

    // 加载历史记录
    const savedHistory = localStorage.getItem('tts_history')
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory)
        setHistory(parsed)
      } catch (e) {
        console.error('加载历史记录失败', e)
      }
    }
    
    // 加载保存的音色样本
    const savedSamples = localStorage.getItem('tts_voice_samples')
    if (savedSamples) {
      try {
        setSavedVoiceSamples(JSON.parse(savedSamples))
      } catch (e) {
        console.error('加载音色样本失败', e)
      }
    }
  }, [])

  // 保存音色样本
  const saveVoiceSample = (name: string, data: string) => {
    const newSample = {
      id: crypto.randomUUID(),
      name,
      data,
      createdAt: Date.now()
    }
    
    const updated = [...savedVoiceSamples, newSample]
    setSavedVoiceSamples(updated)
    localStorage.setItem('tts_voice_samples', JSON.stringify(updated))
    
    return newSample
  }

  // 删除保存的音色样本
  const deleteVoiceSample = (id: string) => {
    const updated = savedVoiceSamples.filter(s => s.id !== id)
    setSavedVoiceSamples(updated)
    localStorage.setItem('tts_voice_samples', JSON.stringify(updated))
  }

  // 加载保存的音色样本
  const loadVoiceSample = (sample: {id: string, name: string, data: string}) => {
    setVoiceSample(sample.data)
    setVoiceSampleName(sample.name + ' (已保存)')
  }

  // 下载音频
  const downloadAudio = useCallback(() => {
    if (!audioBufferRef.current) return
    
    try {
      const numChannels = audioBufferRef.current.numberOfChannels
      const sampleRate = audioBufferRef.current.sampleRate
      const format = 1 // PCM
      const bitDepth = 16
      
      const bytesPerSample = bitDepth / 8
      const blockAlign = numChannels * bytesPerSample
      
      const length = audioBufferRef.current.length
      const dataLength = length * blockAlign
      const bufferSize = 44 + dataLength
      const arrayBuffer = new ArrayBuffer(bufferSize)
      const view = new DataView(arrayBuffer)
      
      // Write WAV header
      const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i))
        }
      }
      
      writeString(0, 'RIFF')
      view.setUint32(4, bufferSize - 8, true)
      writeString(8, 'WAVE')
      writeString(12, 'fmt ')
      view.setUint32(16, 16, true)
      view.setUint16(20, format, true)
      view.setUint16(22, numChannels, true)
      view.setUint32(24, sampleRate, true)
      view.setUint32(28, sampleRate * blockAlign, true)
      view.setUint16(32, blockAlign, true)
      view.setUint16(34, bitDepth, true)
      writeString(36, 'data')
      view.setUint32(40, dataLength, true)
      
      // Write audio data
      let offset = 44
      for (let i = 0; i < length; i++) {
        for (let ch = 0; ch < numChannels; ch++) {
          const sample = audioBufferRef.current!.getChannelData(ch)[i]
          const intSample = Math.max(-1, Math.min(1, sample))
          const int16 = intSample < 0 ? intSample * 0x8000 : intSample * 0x7FFF
          view.setInt16(offset, int16, true)
          offset += 2
        }
      }
      
      const blob = new Blob([arrayBuffer], { type: 'audio/wav' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `tts-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.wav`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('下载失败:', error)
      alert('下载失败: ' + (error instanceof Error ? error.message : '未知错误'))
    }
  }, [])

  // 保存到历史记录
  const saveToHistory = useCallback((textToSave: string) => {
    const newItem: Omit<HistoryItem, 'audioBlob'> = {
      id: crypto.randomUUID(),
      text: textToSave.slice(0, 200), // 只保存前200字符
      model: selectedModel,
      voice: selectedVoice,
      speed,
      timestamp: Date.now()
    }
    
    const updated = [newItem, ...history].slice(0, 20) as HistoryItem[] // 最多保存20条
    setHistory(updated)
    localStorage.setItem('tts_history', JSON.stringify(updated))
  }, [selectedModel, selectedVoice, speed, history])

  // 加载历史记录
  const loadFromHistory = (item: HistoryItem) => {
    setText(item.text)
    setSelectedModel(item.model)
    setSelectedVoice(item.voice)
    setSpeed(item.speed)
    setShowHistory(false)
  }

  // 应用预设模板
  const applyPreset = (preset: typeof PRESET_TEMPLATES[0]) => {
    setSelectedModel(preset.settings.model)
    setSelectedVoice(preset.settings.voice)
    setSpeed(preset.settings.speed)
    setStylePrompt(preset.settings.stylePrompt)
    setSelectedStyle('custom')
    setShowPresets(false)
  }

  // Spring physics for slider
  const springProgress = useSpring(0, { stiffness: 100, damping: 20 })
  useEffect(() => {
    springProgress.set(progress)
  }, [progress, springProgress])

  const handleStylePresetChange = (presetId: string) => {
    setSelectedStyle(presetId)
    const preset = STYLE_PRESETS.find(p => p.id === presetId)
    if (preset) {
      setStylePrompt(preset.prompt)
    }
  }

  // AI 文本优化 - 调用真实 AI API
  const handleAiOptimize = async () => {
    if (!text.trim()) {
      alert('请先输入文本')
      return
    }
    
    // 检查是否配置了 AI
    const config = getAIConfig()
    if (!config) {
      alert('请先配置 AI API Key（点击右上角"API配置"按钮）')
      return
    }
    
    setIsAiOptimizing(true)
    
    try {
      const result = await optimizeText(text)
      
      if (result.error) {
        alert('AI 优化失败: ' + result.error)
      } else if (result.content) {
        // 直接替换为优化后的文本，不保留原文
        setText(result.content.trim())
      } else {
        alert('AI 返回结果为空')
      }
    } catch (error) {
      alert('AI 调用出错: ' + (error instanceof Error ? error.message : '未知错误'))
    } finally {
      setIsAiOptimizing(false)
    }
  }

  // 鸿蒙识别（AI音色识别）- 调用真实 AI API
  const handleVoiceHarmonyAnalyze = async () => {
    if (!text.trim()) {
      alert('请先输入要合成的文本内容，鸿蒙识别将根据文本内容推荐合适的音色')
      return
    }
    
    // 检查是否配置了 AI
    const config = getAIConfig()
    if (!config) {
      alert('请先配置 AI API Key（点击右上角"API配置"按钮）')
      return
    }
    
    setIsVoiceAnalyzing(true)
    
    try {
      const result = await analyzeVoiceForText(text)
      
      if (result.error) {
        alert('鸿蒙识别失败: ' + result.error)
      } else if (result.content) {
        setVoiceDescription(result.content)
      } else {
        alert('AI 返回结果为空')
      }
    } catch (error) {
      alert('AI 调用出错: ' + (error instanceof Error ? error.message : '未知错误'))
    } finally {
      setIsVoiceAnalyzing(false)
    }
  }

  // AI 风格识别 - 调用真实 AI API
  const handleStyleAiAnalyze = async () => {
    if (!text.trim()) {
      alert('请先输入要合成的文本内容，AI识别将根据文本内容推荐合适的风格')
      return
    }
    
    // 检查是否配置了 AI
    const config = getAIConfig()
    if (!config) {
      alert('请先配置 AI API Key（点击右上角"API配置"按钮）')
      return
    }
    
    setIsStyleAnalyzing(true)
    
    try {
      const result = await analyzeStyle(text)
      
      if (result.error) {
        alert('AI 风格识别失败: ' + result.error)
      } else if (result.content) {
        setStylePrompt(result.content)
        setSelectedStyle('custom')
      } else {
        alert('AI 返回结果为空')
      }
    } catch (error) {
      alert('AI 调用出错: ' + (error instanceof Error ? error.message : '未知错误'))
    } finally {
      setIsStyleAnalyzing(false)
    }
  }

  // 随机风格尝试 - 真正的随机风格
  const handleRandomStyle = async () => {
    setIsStyleAnalyzing(true)
    await new Promise(resolve => setTimeout(resolve, 800))
    const randomStyles = [
      '【随机风格】神秘悬疑风格：语速缓慢，语调低沉，在关键词处加重音，营造神秘紧张氛围，适合悬疑故事',
      '【随机风格】浪漫抒情风格：语速轻柔，语调婉转优美，声音温暖柔和，尾音悠长，充满诗意和感性',
      '【随机风格】激情澎湃风格：语速快速有力，语调高昂振奋，重音突出，充满力量和感染力，适合激励内容',
      '【随机风格】幽默风趣风格：语速灵活跳跃，语调俏皮轻快，在笑点处稍作停顿，带有机智和诙谐感',
      '【随机风格】古典优雅风格：语速适中偏慢，语调典雅庄重，发音清晰标准，适合诗词朗诵和古典文学',
      '【随机风格】科技未来风格：语速均匀平稳，语调冷静理性，发音精准，适合科技讲解和未来主题'
    ]
    const randomStyle = randomStyles[Math.floor(Math.random() * randomStyles.length)]
    setStylePrompt(randomStyle)
    setSelectedStyle('custom')
    setIsStyleAnalyzing(false)
  }

  // 选择音色模板
  const handleSelectVoiceTemplate = (template: typeof VOICE_TEMPLATES[0]) => {
    setVoiceDescription(template.desc)
    setShowVoiceTemplates(false)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('audio/')) {
      alert('请上传音频文件（MP3、WAV、M4A等格式）')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('文件大小不能超过10MB')
      return
    }

    setVoiceSampleName(file.name)

    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result as string
      setVoiceSample(base64)
    }
    reader.readAsDataURL(file)
  }

  const clearVoiceSample = () => {
    setVoiceSample(null)
    setVoiceSampleName('')
    setVoiceDescription('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleGenerate = useCallback(async () => {
    if (!text.trim()) {
      alert('请输入要合成的文本')
      return
    }

    if (selectedModel === 'mimo-v2.5-tts-voiceclone' && !voiceSample) {
      alert('音色克隆模式需要上传音频样本')
      return
    }

    if (selectedModel === 'mimo-v2.5-tts-voicedesign' && !voiceDescription.trim()) {
      alert('音色设计模式需要填写音色描述')
      return
    }

    setIsGenerating(true)
    setProgress(0)

    try {
      // 构建请求参数，添加唱歌优化标记
      const requestParams: Parameters<typeof synthesizeSpeech>[0] = {
        model: selectedModel,
        text: text.trim(),
        voice: selectedModel === 'mimo-v2.5-tts' ? selectedVoice : undefined,
        style_prompt: stylePrompt || undefined,
        speed,
        voice_sample: voiceSample || undefined,
        voice_description: voiceDescription || undefined
      }

      // 如果启用了唱歌模式，在文本开头添加 (唱歌) 标签和选中的风格标签
      if (isSingingMode && selectedModel === 'mimo-v2.5-tts') {
        const tags = selectedSingingTags.length > 0 ? selectedSingingTags.join('') : ''
        requestParams.text = `(唱歌)${tags}${requestParams.text}`
      }

      const audioBuffer = await synthesizeSpeech(
        requestParams,
        () => {
          setProgress(prev => Math.min(prev + 5, 95))
        }
      )

      audioBufferRef.current = audioBuffer
      setProgress(100)
      
      // 保存到历史记录
      saveToHistory(text.trim())
    } catch (error) {
      console.error('生成失败:', error)
      alert(`生成失败: ${error instanceof Error ? error.message : '未知错误'}`)
    } finally {
      setIsGenerating(false)
    }
  }, [text, selectedModel, selectedVoice, stylePrompt, speed, voiceSample, voiceDescription])

  const handlePlay = () => {
    if (!audioBufferRef.current) return

    if (isPlaying) {
      sourceRef.current?.stop()
      setIsPlaying(false)
      return
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }

    const source = audioContextRef.current.createBufferSource()
    source.buffer = audioBufferRef.current
    source.connect(audioContextRef.current.destination)

    source.onended = () => {
      setIsPlaying(false)
    }

    sourceRef.current = source
    source.start()
    setIsPlaying(true)
  }

  const handleStop = () => {
    sourceRef.current?.stop()
    setIsPlaying(false)
  }

  return (
    <div className="app-container">
      {/* 背景装饰层 */}
      <div className="app-background">
        <div className="vine-decoration vine-left" />
        <div className="vine-decoration vine-right" />
        <div className="mesh-gradient" />
      </div>

      {/* 藤蔓玫瑰装饰 */}
      <RoseVineDecoration />

      {/* Top Navigation Bar */}
      <div className="top-nav">
        <div className="top-nav-content">
          <div className="nav-brand">
            <Sparkles size={20} />
            <span>MiMo TTS</span>
          </div>
          <div className="nav-actions">
            <motion.button
              className="nav-icon-btn"
              onClick={() => setShowPresets(!showPresets)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="预设模板"
            >
              <Star size={18} />
              <span>预设</span>
            </motion.button>
            <motion.button
              className="nav-icon-btn"
              onClick={() => setShowScienceGenerator(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="科普视频创作"
            >
              <Video size={18} />
              <span>创作</span>
            </motion.button>
            <motion.button
              className="nav-icon-btn"
              onClick={() => setShowHistory(!showHistory)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="历史记录"
            >
              <Clock size={18} />
              <span>历史</span>
            </motion.button>
            <AiEnhancements
              text={text}
              onTextOptimized={(optimized) => setText(optimized)}
              onStyleGenerated={(style) => setStylePrompt(style)}
            />
            <ApiConfig />
          </div>
        </div>
      </div>

      {/* Image Carousel */}
      <ImageCarousel />

      {/* 科普视频生成器模态框 */}
      <AnimatePresence>
        {showScienceGenerator && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowScienceGenerator(false)}
          >
            <motion.div
              className="modal-content science-generator-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '1200px', width: '95vw', maxHeight: '90vh', overflow: 'auto' }}
            >
              <div className="modal-header">
                <Video size={20} />
                <h3>科普视频创作</h3>
                <button className="modal-close" onClick={() => setShowScienceGenerator(false)}>
                  <X size={18} />
                </button>
              </div>
              <ScienceVideoGenerator />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.header
        className="app-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="header-content">
          <div className="header-icon-wrapper">
            <Sparkles size={24} />
          </div>
          <div className="header-text">
            <h1>MiMo 语音合成</h1>
            <p>基于 MiMo-V2.5-TTS 系列模型</p>
          </div>
        </div>
      </motion.header>

      <main className="main-content">
        {/* 输入区域 */}
        <motion.div
          className="input-section"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="section-header">
            <Type size={16} />
            <h2>输入文本</h2>
          </div>
          <textarea
            className="text-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="请输入要转换为语音的文本内容..."
            rows={5}
          />
          <div className="input-actions">
            <div className="char-count">{text.length} 字符</div>
            <motion.button
              className="ai-optimize-btn"
              onClick={handleAiOptimize}
              disabled={isAiOptimizing || !text.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isAiOptimizing ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles size={14} />
                </motion.div>
              ) : (
                <Wand2 size={14} />
              )}
              {isAiOptimizing ? '优化中...' : 'AI优化'}
            </motion.button>
          </div>
        </motion.div>

        {/* Bento Grid 设置区域 */}
        <motion.div
          className="bento-grid"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.08, delayChildren: 0.15 }
            }
          }}
        >
          {/* 模型选择 */}
          <motion.div
            className="bento-item"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
            }}
          >
            <div className="section-header" style={{ marginBottom: '1rem', paddingBottom: '0.75rem' }}>
              <SlidersHorizontal size={16} />
              <h2>合成设置</h2>
            </div>
            <div className="settings-grid">
              <div className="setting-group">
                <label>模型选择</label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="setting-select"
                >
                  {MODEL_OPTIONS.map(model => (
                    <option key={model.id} value={model.id}>
                      {model.name} - {model.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="setting-group">
                <label>语速调节</label>
                <div className="speed-control">
                  <span className="speed-label">慢</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="speed-slider"
                  />
                  <span className="speed-label">快</span>
                  <span className="speed-value">{speed.toFixed(1)}x</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 音色/克隆/设计 */}
          <motion.div
            className="bento-item"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
            }}
          >
            <AnimatePresence mode="wait">
              {selectedModel === 'mimo-v2.5-tts' && (
                <motion.div
                  key="voice"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="setting-group">
                    <label>音色选择</label>
                    <select
                      value={selectedVoice}
                      onChange={(e) => setSelectedVoice(e.target.value)}
                      className="setting-select"
                    >
                      {VOICE_OPTIONS.map(voice => (
                        <option key={voice.id} value={voice.id}>
                          {voice.name} - {voice.desc}
                        </option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}

              {selectedModel === 'mimo-v2.5-tts-voicedesign' && (
                <motion.div
                  key="design"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="setting-group">
                    <label>音色描述</label>
                    <textarea
                      className="style-input"
                      value={voiceDescription}
                      onChange={(e) => setVoiceDescription(e.target.value)}
                      placeholder="用文本描述你想要的音色，例如：一个温柔的年轻女声..."
                      rows={3}
                    />
                    <div className="voice-actions">
                      <motion.button
                        className="harmony-analyze-btn"
                        onClick={handleVoiceHarmonyAnalyze}
                        disabled={isVoiceAnalyzing || !voiceDescription.trim()}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {isVoiceAnalyzing ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          >
                            <Brain size={14} />
                          </motion.div>
                        ) : (
                          <Brain size={14} />
                        )}
                        {isVoiceAnalyzing ? '识别中...' : '鸿蒙识别（AI识别）'}
                      </motion.button>
                      <motion.button
                        className="template-toggle-btn"
                        onClick={() => setShowVoiceTemplates(!showVoiceTemplates)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Sparkles size={14} />
                        {showVoiceTemplates ? '隐藏模板' : '热门音色模板'}
                      </motion.button>
                    </div>
                    <AnimatePresence>
                      {showVoiceTemplates && (
                        <motion.div
                          className="voice-templates-grid"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          {VOICE_TEMPLATES.map((template) => (
                            <motion.button
                              key={template.id}
                              className="voice-template-card"
                              onClick={() => handleSelectVoiceTemplate(template)}
                              whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <span className="template-name">{template.name}</span>
                              <span className="template-desc">{template.desc}</span>
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}

              {selectedModel === 'mimo-v2.5-tts-voiceclone' && (
                <motion.div
                  key="clone"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="setting-group">
                    <label>上传音频样本</label>
                    <div className="voice-clone-section">
                      <div className="voice-clone-info">
                        <Info size={15} />
                        <span>上传清晰的音频样本来复刻音色（支持 MP3、WAV、M4A，最大 10MB）</span>
                      </div>

                      {/* 已保存的样本列表 */}
                      {savedVoiceSamples.length > 0 && (
                        <div className="saved-samples-section">
                          <label style={{ marginBottom: '0.5rem' }}>已保存的样本</label>
                          <div className="saved-samples-list">
                            {savedVoiceSamples.map(sample => (
                              <div key={sample.id} className="saved-sample-item">
                                <button
                                  className="sample-load-btn"
                                  onClick={() => loadVoiceSample(sample)}
                                >
                                  <Mic size={14} />
                                  <span>{sample.name}</span>
                                </button>
                                <button
                                  className="sample-delete-btn"
                                  onClick={() => deleteVoiceSample(sample.id)}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 当前上传区域 */}
                      {!voiceSample ? (
                        <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="audio/*"
                            onChange={handleFileUpload}
                            className="file-input"
                          />
                          <Upload size={24} />
                          <p>点击上传音频样本</p>
                          <span className="upload-hint">或将文件拖拽至此区域</span>
                        </div>
                      ) : (
                        <div className="uploaded-file">
                          <div className="file-info">
                            <Mic size={18} />
                            <div className="file-details">
                              <span className="file-name">{voiceSampleName}</span>
                              <span className="file-status">已上传</span>
                            </div>
                          </div>
                          <div className="file-actions">
                            <button 
                              className="save-sample-btn" 
                              onClick={() => {
                                setSampleNameInput(voiceSampleName)
                                setShowSampleNameInput(true)
                              }}
                            >
                              <Star size={14} />
                              保存
                            </button>
                            <button className="clear-button" onClick={clearVoiceSample}>
                              <Trash2 size={15} />
                              移除
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* 风格预设 - 全宽 */}
          <motion.div
            className="bento-item bento-item-full"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
            }}
          >
            <div className="style-section">
              <div className="style-header">
                <label>风格预设</label>
                <div className="style-actions">
                  <motion.button
                    className="style-ai-btn"
                    onClick={handleStyleAiAnalyze}
                    disabled={isStyleAnalyzing}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isStyleAnalyzing ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                        <Brain size={14} />
                      </motion.div>
                    ) : (
                      <Brain size={14} />
                    )}
                    {isStyleAnalyzing ? '识别中...' : 'AI识别'}
                  </motion.button>
                  <motion.button
                    className="style-random-btn"
                    onClick={handleRandomStyle}
                    disabled={isStyleAnalyzing}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Shuffle size={14} />
                    随机尝试
                  </motion.button>
                </div>
              </div>
              <div className="style-buttons">
                {STYLE_PRESETS.map(style => (
                  <motion.button
                    key={style.id}
                    className={`style-button ${selectedStyle === style.id ? 'active' : ''}`}
                    onClick={() => handleStylePresetChange(style.id)}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    {style.name}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="setting-group" style={{ marginTop: '1.25rem' }}>
              <label>自定义风格描述（可选）</label>
              <textarea
                className="style-input"
                value={stylePrompt}
                onChange={(e) => {
                  setStylePrompt(e.target.value)
                  setSelectedStyle('custom')
                }}
                placeholder="用自然语言描述想要的语音风格，例如：用轻快上扬的语调，语速稍快，带着压抑不住的激动..."
                rows={3}
              />
            </div>

            {/* 唱歌优化开关 - 仅在标准TTS模型显示 */}
            {selectedModel === 'mimo-v2.5-tts' && (
              <motion.div
                className="singing-optimization"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="singing-toggle">
                  <Music2 size={18} />
                  <div className="singing-info">
                    <span className="singing-title">唱歌优化</span>
                    <span className="singing-desc">在文本开头添加(唱歌)标签，支持多种风格标签组合</span>
                  </div>
                  <motion.button
                    className={`toggle-switch ${isSingingMode ? 'active' : ''}`}
                    onClick={() => {
                      setIsSingingMode(!isSingingMode)
                      if (!isSingingMode) {
                        setShowSingingTags(true)
                      } else {
                        setShowSingingTags(false)
                        setSelectedSingingTags([])
                      }
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div
                      className="toggle-knob"
                      animate={{ x: isSingingMode ? 20 : 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </motion.button>
                </div>

                {/* 唱歌风格标签选择器 */}
                <AnimatePresence>
                  {isSingingMode && showSingingTags && (
                    <motion.div
                      className="singing-tags-section"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="singing-tags-header">
                        <span>选择唱歌风格标签（可多选）</span>
                        <button 
                          className="clear-tags-btn"
                          onClick={() => setSelectedSingingTags([])}
                        >
                          清除标签
                        </button>
                      </div>
                      
                      {/* 基础情绪 */}
                      <div className="tag-category">
                        <span className="tag-category-title">基础情绪</span>
                        <div className="tag-list">
                          {SINGING_TAGS.emotion.map(tag => (
                            <button
                              key={tag.id}
                              className={`singing-tag ${selectedSingingTags.includes(`(${tag.tag})`) ? 'active' : ''}`}
                              onClick={() => {
                                const tagStr = `(${tag.tag})`
                                setSelectedSingingTags(prev => 
                                  prev.includes(tagStr) 
                                    ? prev.filter(t => t !== tagStr)
                                    : [...prev, tagStr]
                                )
                              }}
                            >
                              {tag.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 复合情绪 */}
                      <div className="tag-category">
                        <span className="tag-category-title">复合情绪</span>
                        <div className="tag-list">
                          {SINGING_TAGS.complexEmotion.map(tag => (
                            <button
                              key={tag.id}
                              className={`singing-tag ${selectedSingingTags.includes(`(${tag.tag})`) ? 'active' : ''}`}
                              onClick={() => {
                                const tagStr = `(${tag.tag})`
                                setSelectedSingingTags(prev => 
                                  prev.includes(tagStr) 
                                    ? prev.filter(t => t !== tagStr)
                                    : [...prev, tagStr]
                                )
                              }}
                            >
                              {tag.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 整体语调 */}
                      <div className="tag-category">
                        <span className="tag-category-title">整体语调</span>
                        <div className="tag-list">
                          {SINGING_TAGS.tone.map(tag => (
                            <button
                              key={tag.id}
                              className={`singing-tag ${selectedSingingTags.includes(`(${tag.tag})`) ? 'active' : ''}`}
                              onClick={() => {
                                const tagStr = `(${tag.tag})`
                                setSelectedSingingTags(prev => 
                                  prev.includes(tagStr) 
                                    ? prev.filter(t => t !== tagStr)
                                    : [...prev, tagStr]
                                )
                              }}
                            >
                              {tag.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 音色定位 */}
                      <div className="tag-category">
                        <span className="tag-category-title">音色定位</span>
                        <div className="tag-list">
                          {SINGING_TAGS.voice.map(tag => (
                            <button
                              key={tag.id}
                              className={`singing-tag ${selectedSingingTags.includes(`(${tag.tag})`) ? 'active' : ''}`}
                              onClick={() => {
                                const tagStr = `(${tag.tag})`
                                setSelectedSingingTags(prev => 
                                  prev.includes(tagStr) 
                                    ? prev.filter(t => t !== tagStr)
                                    : [...prev, tagStr]
                                )
                              }}
                            >
                              {tag.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 预览 */}
                      {selectedSingingTags.length > 0 && (
                        <div className="singing-preview">
                          <span className="preview-label">效果预览：</span>
                          <code className="preview-code">
                            (唱歌){selectedSingingTags.join('')}歌词内容...
                          </code>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* 操作区域 */}
        <motion.div
          className="action-section"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.button
            className="generate-button"
            onClick={handleGenerate}
            disabled={isGenerating || !text.trim()}
            whileHover={{ scale: 1.005 }}
            whileTap={{ scale: 0.98 }}
          >
            {isGenerating ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles size={18} />
                </motion.div>
                生成中... {progress}%
              </>
            ) : (
              <>
                <Sparkles size={18} />
                生成语音
              </>
            )}
          </motion.button>

          {/* 进度条 */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{
                  height: '4px',
                  background: 'var(--zinc-200)',
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  <motion.div
                    style={{
                      height: '100%',
                      background: 'var(--emerald-600)',
                      borderRadius: '2px',
                      originX: 0
                    }}
                    animate={{ scaleX: progress / 100 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 播放控制 */}
          <AnimatePresence>
            {audioBufferRef.current && (
              <motion.div
                className="playback-controls"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.button
                  className="control-button play"
                  onClick={handlePlay}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {isPlaying ? <Pause size={17} /> : <Play size={17} />}
                  {isPlaying ? '暂停' : '播放'}
                </motion.button>
                {isPlaying && (
                  <motion.button
                    className="control-button stop"
                    onClick={handleStop}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Square size={17} />
                    停止
                  </motion.button>
                )}
                <motion.button
                  className="control-button download"
                  onClick={downloadAudio}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  title="下载音频"
                >
                  <Download size={17} />
                  下载
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 预设模板弹窗 */}
        <AnimatePresence>
          {showPresets && (
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPresets(false)}
            >
              <motion.div
                className="modal-content preset-modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: '500px', width: '90vw' }}
              >
                <div className="modal-header">
                  <Star size={20} />
                  <h3>预设模板</h3>
                  <button className="modal-close" onClick={() => setShowPresets(false)}>
                    <X size={18} />
                  </button>
                </div>
                <div className="preset-grid">
                  {PRESET_TEMPLATES.map(preset => (
                    <motion.button
                      key={preset.id}
                      className="preset-card"
                      onClick={() => applyPreset(preset)}
                      whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="preset-icon">{preset.icon}</span>
                      <div className="preset-info">
                        <span className="preset-name">{preset.name}</span>
                        <span className="preset-desc">{preset.desc}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 历史记录弹窗 */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
            >
              <motion.div
                className="modal-content history-modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: '600px', width: '90vw' }}
              >
                <div className="modal-header">
                  <Clock size={20} />
                  <h3>历史记录</h3>
                  <button className="modal-close" onClick={() => setShowHistory(false)}>
                    <X size={18} />
                  </button>
                </div>
                {history.length === 0 ? (
                  <div className="empty-history">
                    <Clock size={48} />
                    <p>暂无历史记录</p>
                  </div>
                ) : (
                  <div className="history-list">
                    {history.map(item => (
                      <motion.button
                        key={item.id}
                        className="history-item"
                        onClick={() => loadFromHistory(item)}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="history-info">
                          <p className="history-text">{item.text}</p>
                          <div className="history-meta">
                            <span>{new Date(item.timestamp).toLocaleString()}</span>
                            <span>{item.model} · {item.voice} · {item.speed}x</span>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 样本命名弹窗 */}
      <AnimatePresence>
        {showSampleNameInput && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSampleNameInput(false)}
          >
            <motion.div
              className="modal-content sample-name-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '400px', width: '90vw' }}
            >
              <div className="modal-header">
                <Star size={20} />
                <h3>保存样本</h3>
                <button className="modal-close" onClick={() => setShowSampleNameInput(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="sample-name-form">
                <label>样本名称</label>
                <input
                  type="text"
                  value={sampleNameInput}
                  onChange={(e) => setSampleNameInput(e.target.value)}
                  placeholder="给这个样本取个名字"
                  className="sample-name-input"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && sampleNameInput.trim()) {
                      saveVoiceSample(sampleNameInput.trim(), voiceSample!)
                      setShowSampleNameInput(false)
                      setSampleNameInput('')
                    }
                  }}
                  autoFocus
                />
                <div className="sample-name-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setShowSampleNameInput(false)
                      setSampleNameInput('')
                    }}
                  >
                    取消
                  </button>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      if (sampleNameInput.trim() && voiceSample) {
                        saveVoiceSample(sampleNameInput.trim(), voiceSample)
                        setShowSampleNameInput(false)
                        setSampleNameInput('')
                      }
                    }}
                    disabled={!sampleNameInput.trim()}
                  >
                    保存
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
