import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Video, FileText, Mic, Palette, Download, Sparkles,
  ChevronRight, Loader2, Check, Play, Eye, Settings,
  ArrowLeft, ArrowRight, Clock, Layers, Type, Image as ImageIcon,
  CheckCircle2, AlertCircle, Wand2, Music, Volume2,
  X, ChevronUp, ChevronDown
} from 'lucide-react'
import { generatePPTFromTopic, getAIConfig, getTtsConfig, recommendTemplate, recommendVoice } from '../services/ai'

const SCIENCE_TEMPLATES = [
  {
    id: 'basic-science',
    name: '基础科普',
    desc: '适合解释科学概念和原理',
    structure: ['cover', 'toc', 'bullets', 'stat-highlight', 'two-column', 'thanks'],
    theme: 'minimal-white',
    accent: 'emerald'
  },
  {
    id: 'knowledge-graph',
    name: '知识图谱',
    desc: '展示知识关系和架构视图',
    structure: ['cover', 'toc', 'arch-diagram', 'bullets', 'timeline', 'thanks'],
    theme: 'knowledge-arch-blueprint',
    accent: 'blue'
  },
  {
    id: 'cyber-tech',
    name: '科技前沿',
    desc: '科技话题，赛博朋克风格',
    structure: ['cover', 'toc', 'bullets', 'code', 'stat-highlight', 'thanks'],
    theme: 'cyberpunk-neon',
    accent: 'cyan'
  },
  {
    id: 'elegant-education',
    name: '优雅教育',
    desc: '温和的教学风格',
    structure: ['cover', 'toc', 'bullets', 'big-quote', 'process-steps', 'thanks'],
    theme: 'editorial-serif',
    accent: 'rose'
  }
]

const VOICE_OPTIONS = [
  { id: '冰糖', name: '冰糖', desc: '温暖女声', tag: 'female' },
  { id: '茉莉', name: '茉莉', desc: '活泼女声', tag: 'female' },
  { id: '苏打', name: '苏打', desc: '沉稳男声', tag: 'male' },
  { id: '白桦', name: '白桦', desc: '知性男声', tag: 'male' }
]

const BG_MUSIC_OPTIONS = [
  { id: 'none', name: '无背景音乐', desc: '纯配音' },
  { id: 'light', name: '轻快', desc: '轻松愉悦' },
  { id: 'tech', name: '科技', desc: '现代电子' },
  { id: 'warm', name: '温暖', desc: '柔和钢琴' },
  { id: 'epic', name: '宏大', desc: '气势恢宏' }
]

interface Slide {
  type: string
  title: string
  subtitle?: string
  content: string[]
  script: string
  duration: number
}

interface PPTProject {
  title: string
  subtitle: string
  slides: Slide[]
  theme: string
  totalDuration: number
}

const TemplateCard = ({ template, selected, onClick, aiRecommended }: { 
  template: typeof SCIENCE_TEMPLATES[0]
  selected: boolean
  onClick: () => void
  aiRecommended?: boolean
}) => {
  return (
    <motion.button
      className={`template-card ${selected ? 'active' : ''} ${aiRecommended ? 'ai-recommended' : ''}`}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      layout
    >
      {aiRecommended && (
        <div className="ai-badge">
          <Wand2 size={10} />
          <span>AI 推荐</span>
        </div>
      )}
      <div className="template-preview">
        <div className={`template-accent template-accent-${template.accent}`} />
        <div className="template-structure">
          {template.structure.slice(0, 4).map((_s, i) => (
            <div key={i} className="structure-block" style={{ width: `${20 + i * 10}%` }} />
          ))}
        </div>
      </div>
      <div className="template-info">
        <span className="template-name">{template.name}</span>
        <span className="template-desc">{template.desc}</span>
        <div className="template-meta">
          <Layers size={12} />
          <span>{template.structure.length} 页幻灯片</span>
        </div>
      </div>
      {selected && (
        <motion.div 
          className="template-check"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <CheckCircle2 size={16} />
        </motion.div>
      )}
    </motion.button>
  )
}

const VoiceOption = ({ voice, selected, onClick, aiRecommended }: {
  voice: typeof VOICE_OPTIONS[0]
  selected: boolean
  onClick: () => void
  aiRecommended?: boolean
}) => (
  <motion.button
    className={`voice-option ${selected ? 'active' : ''} ${aiRecommended ? 'ai-recommended' : ''}`}
    onClick={onClick}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    layout
  >
    {aiRecommended && (
      <div className="ai-badge-voice">
        <Wand2 size={10} />
        <span>推荐</span>
      </div>
    )}
    <div className="voice-avatar">
      <Mic size={14} />
    </div>
    <div className="voice-info">
      <span className="voice-name">{voice.name}</span>
      <span className="voice-desc">{voice.desc}</span>
    </div>
    {selected && <div className="voice-indicator" />}
  </motion.button>
)

const SlidePreviewCard = ({ slide, index, onClick, isActive }: { 
  slide: Slide; 
  index: number;
  onClick?: () => void;
  isActive?: boolean;
}) => (
  <motion.div
    className={`slide-card ${isActive ? 'active' : ''}`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08, type: 'spring', stiffness: 100, damping: 20 }}
    whileHover={{ y: -4 }}
    layout
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default' }}
  >
    <div className="slide-header">
      <span className="slide-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="slide-type">{slide.type}</span>
      <div className="slide-duration">
        <Clock size={12} />
        <span>{slide.duration}秒</span>
      </div>
    </div>
    <h4 className="slide-title">{slide.title}</h4>
    {slide.subtitle && <p className="slide-subtitle">{slide.subtitle}</p>}
    {slide.content.length > 0 && (
      <ul className="slide-points">
        {slide.content.map((point, i) => (
          <li key={i}>{point}</li>
        ))}
      </ul>
    )}
    <div className="slide-script">
      <Type size={12} />
      <span>{slide.script}</span>
    </div>
  </motion.div>
)

// PPT 幻灯片预览组件
const SlideImagePreview = ({ taskId, slideIndex, totalSlides }: { taskId: string; slideIndex: number; totalSlides: number }) => {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  
  const imageUrl = `http://localhost:3001/slides/${taskId}/slide-${String(slideIndex).padStart(3, '0')}.png`
  
  return (
    <div className="slide-image-preview">
      {!loaded && !error && (
        <div className="slide-image-loading">
          <Loader2 size={24} className="spin" />
          <span>加载中...</span>
        </div>
      )}
      {error && (
        <div className="slide-image-error">
          <ImageIcon size={24} />
          <span>预览图加载失败</span>
        </div>
      )}
      <img
        src={imageUrl}
        alt={`幻灯片 ${slideIndex + 1}`}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        style={{ opacity: loaded ? 1 : 0 }}
      />
      <div className="slide-image-overlay">
        <span className="slide-image-num">{slideIndex + 1} / {totalSlides}</span>
      </div>
    </div>
  )
}

export function ScienceVideoGenerator() {
  const [step, setStep] = useState(1)
  const [topic, setTopic] = useState('')
  const [content, setContent] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(SCIENCE_TEMPLATES[0])
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0])
  const [selectedBgMusic, setSelectedBgMusic] = useState(BG_MUSIC_OPTIONS[0])
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentPhase, setCurrentPhase] = useState('')
  const [pptProject, setPptProject] = useState<PPTProject | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [videoTaskId, setVideoTaskId] = useState<string | null>(null)
  
  // AI 推荐状态
  const [aiRecommendedTemplate, setAiRecommendedTemplate] = useState<string | null>(null)
  const [aiRecommendedVoice, setAiRecommendedVoice] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  
  // 预览状态
  const [previewTaskId, setPreviewTaskId] = useState<string | null>(null)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [previewSlideIndex, setPreviewSlideIndex] = useState(0)
  
  // 展开/折叠状态
  const [showVoiceDesign, setShowVoiceDesign] = useState(false)
  const [showVoiceClone, setShowVoiceClone] = useState(false)

  // AI 智能分析主题
  const analyzeTopic = useCallback(async () => {
    if (!topic.trim()) return
    
    setIsAnalyzing(true)
    setError(null)
    
    try {
      const aiConfig = getAIConfig()
      if (!aiConfig) {
        setIsAnalyzing(false)
        return
      }

      // 并行请求模板推荐和音色推荐
      const [templateResult, voiceResult] = await Promise.all([
        recommendTemplate(topic),
        recommendVoice(topic, content)
      ])
      
      if (templateResult.content) {
        try {
          const jsonStr = templateResult.content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
          const data = JSON.parse(jsonStr)
          if (data.templateId) {
            setAiRecommendedTemplate(data.templateId)
            const template = SCIENCE_TEMPLATES.find(t => t.id === data.templateId)
            if (template) setSelectedTemplate(template)
          }
        } catch (e) {
          console.warn('模板推荐解析失败:', e)
        }
      }
      
      if (voiceResult.content) {
        try {
          const jsonStr = voiceResult.content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
          const data = JSON.parse(jsonStr)
          if (data.voiceId) {
            setAiRecommendedVoice(data.voiceId)
            const voice = VOICE_OPTIONS.find(v => v.id === data.voiceId)
            if (voice) setSelectedVoice(voice)
          }
        } catch (e) {
          console.warn('音色推荐解析失败:', e)
        }
      }
    } catch (err) {
      console.error('AI 分析失败:', err)
    } finally {
      setIsAnalyzing(false)
    }
  }, [topic, content])

  const generatePPT = useCallback(async () => {
    if (!topic.trim()) {
      setError('请输入主题')
      return
    }
    
    setIsGenerating(true)
    setProgress(0)
    setError(null)
    setCurrentPhase('正在检查配置...')

    try {
      const aiConfig = getAIConfig()
      console.log('AI Config:', aiConfig)
      
      if (!aiConfig || !aiConfig.apiKey) {
        setError('请先在右上角 "API配置" 中设置 AI API Key 和模型')
        setIsGenerating(false)
        return
      }

      setProgress(10)
      setCurrentPhase('正在调用 AI 生成内容...')
      console.log('调用 AI 生成 PPT, 主题:', topic)

      const result = await generatePPTFromTopic(topic, content, selectedTemplate.name)
      console.log('AI 返回结果:', result)
      
      if (result.error) {
        setError(result.error)
        setIsGenerating(false)
        return
      }

      if (!result.content) {
        setError('AI 返回为空，请重试')
        setIsGenerating(false)
        return
      }

      setProgress(60)
      setCurrentPhase('正在解析生成内容...')

      let parsed: PPTProject
      try {
        const jsonStr = result.content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
        console.log('解析 JSON:', jsonStr.substring(0, 200))
        const data = JSON.parse(jsonStr)
        
        if (!data.title || !data.slides || !Array.isArray(data.slides)) {
          throw new Error('AI 返回格式不正确，缺少 title 或 slides')
        }

        parsed = {
          title: data.title,
          subtitle: `AI 自动生成 · ${new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })}`,
          slides: data.slides.map((s: any) => ({
            type: s.type || 'bullets',
            title: s.title || '',
            subtitle: s.subtitle || '',
            content: Array.isArray(s.content) ? s.content : [],
            script: s.script || '',
            duration: s.duration || 10
          })),
          theme: selectedTemplate.theme,
          totalDuration: 0
        }

        parsed.totalDuration = parsed.slides.reduce((sum: number, s: Slide) => sum + s.duration, 0)
        console.log('解析后的 PPT:', parsed)
      } catch (parseError) {
        console.error('解析错误:', parseError)
        setError('AI 返回内容解析失败：' + (parseError instanceof Error ? parseError.message : '未知错误'))
        setIsGenerating(false)
        return
      }

      setProgress(90)
      setCurrentPhase('正在应用主题和布局...')

      await new Promise(r => setTimeout(r, 300))
      setProgress(100)
      setCurrentPhase('生成完成，请预览')

      setPptProject(parsed)
      setIsGenerating(false)
      setStep(2)
    } catch (err) {
      console.error('生成 PPT 错误:', err)
      setError('生成失败：' + (err instanceof Error ? err.message : '未知错误'))
      setIsGenerating(false)
    }
  }, [topic, content, selectedTemplate])

  // 预览 PPT（生成截图）
  const previewPPT = useCallback(async () => {
    if (!pptProject) return
    
    setIsGenerating(true)
    setError(null)
    setCurrentPhase('正在生成预览...')
    
    try {
      const response = await fetch('http://localhost:3001/api/video/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: pptProject.title,
          slides: pptProject.slides,
          theme: selectedTemplate.theme
        })
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || '预览生成失败')
      }

      const { taskId } = await response.json()
      setPreviewTaskId(taskId)
      setPreviewSlideIndex(0)
      setShowPreviewModal(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : '预览生成失败')
    } finally {
      setIsGenerating(false)
    }
  }, [pptProject, selectedTemplate])

  const generateVideo = useCallback(async () => {
    if (!pptProject) {
      console.warn('没有 PPT 项目')
      return
    }
    
    console.log('开始生成视频，项目:', pptProject)
    console.log('音色:', selectedVoice.id, '主题:', selectedTemplate.theme)
    
    const ttsConfig = getTtsConfig()
    if (!ttsConfig || !ttsConfig.apiKey) {
      setError('请先在右上角 "API 配置" 中设置 TTS API Key')
      console.error('没有 TTS API Key')
      return
    }
    
    setIsGenerating(true)
    setProgress(0)
    setError(null)
    setCurrentPhase('正在提交生成任务...')
    setVideoTaskId(null)

    try {
      console.log('发送请求到后端...')
      const response = await fetch('http://localhost:3001/api/video/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: pptProject.title,
          slides: pptProject.slides,
          voice: selectedVoice.id,
          theme: selectedTemplate.theme,
          apiKey: ttsConfig.apiKey,
          ttsApiUrl: ttsConfig.apiUrl,
          bgMusic: selectedBgMusic.id
        })
      })

      console.log('后端响应状态:', response.status)
      
      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || '提交任务失败')
      }

      const { taskId } = await response.json()
      console.log('任务已提交, taskId:', taskId)
      setVideoTaskId(taskId)
      setCurrentPhase('任务已提交，等待处理...')

      // Poll task status
      let consecutive404 = 0
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await fetch(`http://localhost:3001/api/video/status/${taskId}`)
          
          if (statusRes.status === 404) {
            consecutive404++
            if (consecutive404 > 3) {
              clearInterval(pollInterval)
              setError('任务已丢失（后端可能重启了），请重新生成')
              setIsGenerating(false)
            }
            return
          }
          
          if (!statusRes.ok) {
            const errData = await statusRes.json().catch(() => ({}))
            console.error('获取状态失败:', errData)
            return
          }

          const taskData = await statusRes.json()
          console.log('任务状态:', taskData)
          setProgress(taskData.progress || 0)
          setCurrentPhase(taskData.phase || '处理中...')

          if (taskData.status === 'completed') {
            clearInterval(pollInterval)
            setProgress(100)
            setCurrentPhase('导出完成')
            setIsGenerating(false)
            setStep(3)
          } else if (taskData.status === 'failed') {
            clearInterval(pollInterval)
            setError(taskData.error || '视频生成失败')
            setIsGenerating(false)
          }
        } catch (pollErr) {
          console.warn('轮询状态错误:', pollErr)
        }
      }, 1500)

      // Safety timeout
      setTimeout(() => {
        clearInterval(pollInterval)
      }, 600000)

    } catch (err) {
      console.error('生成视频错误:', err)
      setError(err instanceof Error ? err.message : '提交失败，请检查后端是否运行')
      setIsGenerating(false)
    }
  }, [pptProject, selectedVoice, selectedTemplate, selectedBgMusic])

  const handleDownload = useCallback(() => {
    if (videoTaskId) {
      const a = document.createElement('a')
      a.href = `http://localhost:3001/outputs/${videoTaskId}.mp4`
      a.download = `${pptProject?.title || 'video'}.mp4`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }, [videoTaskId, pptProject])

  const stepItems = [
    { num: 1, label: '输入内容' },
    { num: 2, label: '预览确认' },
    { num: 3, label: '导出视频' }
  ]

  return (
    <div className="video-generator">
      <header className="generator-header">
        <div className="header-left">
          <Video size={20} strokeWidth={1.5} />
          <div>
            <h2>科普视频工作室</h2>
            <p className="header-subtitle">从内容到配音教学视频，一键生成</p>
          </div>
        </div>
        <span className="version-badge">0.2 测试版</span>
      </header>

      <nav className="step-nav">
        {stepItems.map((s, i) => (
          <motion.div 
            key={s.num}
            className={`step-item ${step >= s.num ? 'active' : ''} ${step === s.num ? 'current' : ''}`}
            onClick={() => step > s.num && setStep(s.num)}
            whileHover={step > s.num ? { scale: 1.02 } : {}}
            whileTap={step > s.num ? { scale: 0.98 } : {}}
          >
            <div className="step-number">
              {step > s.num ? <Check size={12} /> : s.num}
            </div>
            <span className="step-label">{s.label}</span>
            {i < stepItems.length - 1 && <div className="step-connector" />}
          </motion.div>
        ))}
      </nav>

      <AnimatePresence mode="wait">
        <motion.main
          key={step}
          className="generator-content"
          initial={{ opacity: 0, x: step > 1 ? -20 : 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: step > 1 ? 20 : -20 }}
          transition={{ duration: 0.25 }}
        >
          {step === 1 && (
            <div className="content-step input-step">
              <section className="input-group">
                <label className="field-label">
                  <FileText size={14} strokeWidth={1.5} />
                  <span>主题</span>
                </label>
                <div className="topic-input-wrapper">
                  <input
                    type="text"
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    placeholder="你想讲解什么主题？"
                    className="text-input"
                  />
                  {topic.trim() && (
                    <motion.button
                      className="ai-analyze-btn"
                      onClick={analyzeTopic}
                      disabled={isAnalyzing}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {isAnalyzing ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <Wand2 size={14} />
                      )}
                      <span>{isAnalyzing ? '分析中...' : 'AI 智能推荐'}</span>
                    </motion.button>
                  )}
                </div>
                {aiRecommendedTemplate && (
                  <motion.p 
                    className="ai-recommend-hint"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Sparkles size={12} />
                    AI 已根据主题推荐模板和音色
                  </motion.p>
                )}
              </section>

              <section className="input-group">
                <label className="field-label">
                  <Type size={14} strokeWidth={1.5} />
                  <span>内容大纲 <span className="optional">（可选）</span></span>
                </label>
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="粘贴你的要点或大纲，系统会自动将其组织成幻灯片。"
                  rows={5}
                  className="text-area"
                />
              </section>

              <section className="template-section">
                <label className="section-label">
                  <Palette size={14} strokeWidth={1.5} />
                  <span>模板</span>
                  {aiRecommendedTemplate && (
                    <span className="ai-tag">
                      <Wand2 size={10} />
                      AI 推荐
                    </span>
                  )}
                </label>
                <div className="template-grid">
                  {SCIENCE_TEMPLATES.map(t => (
                    <TemplateCard
                      key={t.id}
                      template={t}
                      selected={selectedTemplate.id === t.id}
                      onClick={() => setSelectedTemplate(t)}
                      aiRecommended={aiRecommendedTemplate === t.id}
                    />
                  ))}
                </div>
              </section>

              <section className="voice-section">
                <label className="section-label">
                  <Mic size={14} strokeWidth={1.5} />
                  <span>配音音色</span>
                  {aiRecommendedVoice && (
                    <span className="ai-tag">
                      <Wand2 size={10} />
                      AI 推荐
                    </span>
                  )}
                </label>
                <div className="voice-grid">
                  {VOICE_OPTIONS.map(v => (
                    <VoiceOption
                      key={v.id}
                      voice={v}
                      selected={selectedVoice.id === v.id}
                      onClick={() => setSelectedVoice(v)}
                      aiRecommended={aiRecommendedVoice === v.id}
                    />
                  ))}
                </div>
                
                {/* 音色设计选项 */}
                <div className="voice-extra-options">
                  <button 
                    className="expand-btn"
                    onClick={() => setShowVoiceDesign(!showVoiceDesign)}
                  >
                    <Settings size={12} />
                    <span>音色设计</span>
                    {showVoiceDesign ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                  <AnimatePresence>
                    {showVoiceDesign && (
                      <motion.div
                        className="expand-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <p className="hint-text">输入描述性文字，AI 将为你定制专属音色</p>
                        <input 
                          type="text" 
                          placeholder="例如：温柔知性的女性声音，语速适中..."
                          className="text-input"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <button 
                    className="expand-btn"
                    onClick={() => setShowVoiceClone(!showVoiceClone)}
                  >
                    <Volume2 size={12} />
                    <span>克隆音色</span>
                    {showVoiceClone ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                  <AnimatePresence>
                    {showVoiceClone && (
                      <motion.div
                        className="expand-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <p className="hint-text">上传音频样本，克隆你的专属音色</p>
                        <div className="upload-area">
                          <Upload size={20} />
                          <span>点击或拖拽上传音频</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>

              <section className="bg-music-section">
                <label className="section-label">
                  <Music size={14} strokeWidth={1.5} />
                  <span>背景音乐</span>
                </label>
                <div className="bg-music-grid">
                  {BG_MUSIC_OPTIONS.map(m => (
                    <motion.button
                      key={m.id}
                      className={`bg-music-option ${selectedBgMusic.id === m.id ? 'active' : ''}`}
                      onClick={() => setSelectedBgMusic(m)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Music size={14} />
                      <div>
                        <span className="music-name">{m.name}</span>
                        <span className="music-desc">{m.desc}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>

              <AnimatePresence>
                {error && (
                  <motion.div
                    className="error-banner"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {isGenerating && (
                <motion.div 
                  className="progress-indicator"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <Loader2 size={16} className="spin" />
                  <span className="phase-text">{currentPhase}</span>
                  <span className="progress-text">{Math.round(progress)}%</span>
                </motion.div>
              )}

              <button
                className="primary-action"
                onClick={generatePPT}
                disabled={!topic.trim() || isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>{currentPhase}</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} strokeWidth={1.5} />
                    <span>生成演示文稿</span>
                    <ArrowRight size={16} strokeWidth={1.5} />
                  </>
                )}
              </button>

              {isGenerating && (
                <div className="progress-track">
                  <motion.div 
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && pptProject && (
            <div className="content-step review-step">
              <div className="review-summary">
                <div className="summary-card">
                  <h3>{pptProject.title}</h3>
                  <p>{pptProject.subtitle}</p>
                  <div className="summary-stats">
                    <div className="stat">
                      <span className="stat-value">{pptProject.slides.length}</span>
                      <span className="stat-label">页幻灯片</span>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat">
                      <span className="stat-value">{pptProject.totalDuration}秒</span>
                      <span className="stat-label">总时长</span>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat">
                      <span className="stat-value">{selectedVoice.name}</span>
                      <span className="stat-label">配音</span>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat">
                      <span className="stat-value">{selectedBgMusic.name}</span>
                      <span className="stat-label">背景音乐</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="slides-stack">
                {pptProject.slides.map((slide, idx) => (
                  <SlidePreviewCard 
                    key={idx} 
                    slide={slide} 
                    index={idx}
                    onClick={() => {
                      setPreviewSlideIndex(idx)
                      setShowPreviewModal(true)
                    }}
                  />
                ))}
              </div>

              <div className="review-actions">
                <button className="secondary-action" onClick={() => setStep(1)}>
                  <ArrowLeft size={14} strokeWidth={1.5} />
                  <span>编辑内容</span>
                </button>
                <button 
                  className="preview-action"
                  onClick={previewPPT}
                  disabled={isGenerating}
                >
                  <Eye size={14} strokeWidth={1.5} />
                  <span>预览幻灯片</span>
                </button>
                <button 
                  className="primary-action" 
                  onClick={generateVideo}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 size={14} className="spin" />
                      <span>{currentPhase || '生成中...'}</span>
                    </>
                  ) : (
                    <>
                      <Play size={14} strokeWidth={1.5} />
                      <span>生成视频</span>
                      <ArrowRight size={14} strokeWidth={1.5} />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="content-step export-step">
              <div className="export-status">
                <motion.div 
                  className="export-icon"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Video size={48} strokeWidth={1.5} />
                </motion.div>
                <h3>视频生成完成</h3>
                <p className="export-meta">
                  {pptProject?.slides.length} 页幻灯片 · {pptProject?.totalDuration}秒 · {selectedVoice.name} 配音
                </p>
              </div>

              <div className="export-preview">
                <div className="preview-frame">
                  {videoTaskId ? (
                    <video 
                      controls 
                      src={`http://localhost:3001/outputs/${videoTaskId}.mp4`}
                      className="video-player"
                    />
                  ) : (
                    <div className="preview-placeholder">
                      <ImageIcon size={32} strokeWidth={1.5} />
                      <span>视频预览</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="export-actions">
                <button className="secondary-action" onClick={() => setStep(2)}>
                  <ArrowLeft size={14} strokeWidth={1.5} />
                  <span>返回预览</span>
                </button>
                <button className="primary-action" onClick={handleDownload}>
                  <Download size={14} strokeWidth={1.5} />
                  <span>下载 MP4</span>
                </button>
              </div>
            </div>
          )}
        </motion.main>
      </AnimatePresence>

      {/* 幻灯片预览模态框 */}
      <AnimatePresence>
        {showPreviewModal && previewTaskId && pptProject && (
          <motion.div
            className="modal-overlay preview-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPreviewModal(false)}
          >
            <motion.div
              className="modal-content preview-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="preview-modal-header">
                <h3>幻灯片预览</h3>
                <button className="modal-close" onClick={() => setShowPreviewModal(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="preview-modal-body">
                <SlideImagePreview 
                  taskId={previewTaskId} 
                  slideIndex={previewSlideIndex}
                  totalSlides={pptProject.slides.length}
                />
              </div>
              <div className="preview-modal-footer">
                <button 
                  className="secondary-action"
                  disabled={previewSlideIndex === 0}
                  onClick={() => setPreviewSlideIndex(i => Math.max(0, i - 1))}
                >
                  <ChevronLeft size={14} />
                  上一页
                </button>
                <span className="slide-counter">
                  {previewSlideIndex + 1} / {pptProject.slides.length}
                </span>
                <button 
                  className="secondary-action"
                  disabled={previewSlideIndex >= pptProject.slides.length - 1}
                  onClick={() => setPreviewSlideIndex(i => Math.min(pptProject.slides.length - 1, i + 1))}
                >
                  下一页
                  <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// 缺少的导入
import { Upload, ChevronLeft } from 'lucide-react'
