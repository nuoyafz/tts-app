import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, Sparkles, Brain, Music, X, Loader2, GripHorizontal } from 'lucide-react'

interface AiEnhancementsProps {
  text: string
  onTextOptimized: (optimizedText: string) => void
  onStyleGenerated: (style: string) => void
}

const AI_FEATURES = [
  {
    id: 'optimize',
    name: '文本优化',
    icon: Wand2,
    desc: '语法检查、语义优化和表达增强'
  },
  {
    id: 'analyze',
    name: 'AI文本识别',
    icon: Brain,
    desc: '情感分析、主题提取和意图识别'
  },
  {
    id: 'voice',
    name: 'AI音色设计',
    icon: Music,
    desc: '个性化音色生成和调整'
  },
  {
    id: 'style',
    name: 'AI风格预设',
    icon: Sparkles,
    desc: '智能生成语音风格模板'
  }
]

export function AiEnhancements({ text, onTextOptimized, onStyleGenerated }: AiEnhancementsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeFeature, setActiveFeature] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState('')
  const [analysisResult, setAnalysisResult] = useState<{
    emotion?: string
    theme?: string
    intent?: string
  }>({})

  // 拖拽相关状态
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const modalRef = useRef<HTMLDivElement>(null)

  // 当弹窗打开时，重置位置到屏幕中心
  useEffect(() => {
    if (isOpen) {
      const centerX = window.innerWidth / 2 - 250 // 假设弹窗宽度约500px
      const centerY = window.innerHeight / 2 - 200 // 假设弹窗高度约400px
      setPosition({ x: centerX, y: Math.max(centerY, 80) })
    }
  }, [isOpen])

  // 处理拖拽开始
  const handleDragStart = (e: React.MouseEvent) => {
    setIsDragging(true)
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    }
  }

  // 处理拖拽中
  const handleDragMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault()
    const newX = e.clientX - dragStartRef.current.x
    const newY = e.clientY - dragStartRef.current.y

    // 限制在可视区域内
    const maxX = window.innerWidth - 500
    const maxY = window.innerHeight - 400
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    })
  }

  // 处理拖拽结束
  const handleDragEnd = () => {
    setIsDragging(false)
  }

  const handleOptimize = async () => {
    if (!text.trim()) {
      alert('请先输入文本')
      return
    }
    setIsProcessing(true)
    setActiveFeature('optimize')

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500))

    const optimizations = [
      '优化后的文本更加流畅自然，表达更加精准',
      '已修正语法错误，增强语义表达',
      '文本已优化，语气更加生动有力'
    ]
    const optimized = optimizations[Math.floor(Math.random() * optimizations.length)]
    setResult(optimized)
    onTextOptimized(text + '\n\n【优化建议】' + optimized)
    setIsProcessing(false)
  }

  const handleAnalyze = async () => {
    if (!text.trim()) {
      alert('请先输入文本')
      return
    }
    setIsProcessing(true)
    setActiveFeature('analyze')

    await new Promise(resolve => setTimeout(resolve, 1200))

    setAnalysisResult({
      emotion: '积极、热情',
      theme: '日常对话',
      intent: '信息传达'
    })
    setIsProcessing(false)
  }

  const handleVoiceDesign = async () => {
    setIsProcessing(true)
    setActiveFeature('voice')

    await new Promise(resolve => setTimeout(resolve, 1000))

    const voices = [
      '温柔知性女声，适合朗读和播客',
      '沉稳磁性男声，适合新闻播报',
      '活泼清亮女声，适合动画配音'
    ]
    setResult(voices[Math.floor(Math.random() * voices.length)])
    setIsProcessing(false)
  }

  const handleStyleGenerate = async () => {
    setIsProcessing(true)
    setActiveFeature('style')

    await new Promise(resolve => setTimeout(resolve, 1000))

    const styles = [
      '温暖治愈风格：语速适中，语调柔和，适合睡前故事和情感分享',
      '专业播报风格：语速清晰，语调平稳，适合新闻和知识讲解',
      '活泼欢快风格：语速稍快，语调上扬，适合儿童内容和娱乐节目'
    ]
    const style = styles[Math.floor(Math.random() * styles.length)]
    setResult(style)
    onStyleGenerated(style)
    setIsProcessing(false)
  }

  const handleAction = (featureId: string) => {
    switch (featureId) {
      case 'optimize':
        handleOptimize()
        break
      case 'analyze':
        handleAnalyze()
        break
      case 'voice':
        handleVoiceDesign()
        break
      case 'style':
        handleStyleGenerate()
        break
    }
  }

  return (
    <>
      {/* AI Features Button */}
      <motion.button
        className="ai-features-btn"
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Sparkles size={18} />
        <span>AI增强</span>
      </motion.button>

      {/* AI Features Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              ref={modalRef}
              className={`modal-content ai-modal ${isDragging ? 'dragging' : ''}`}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
                x: position.x,
                y: position.y
              }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                left: 0,
                top: 0,
                margin: 0,
                transform: `translate(${position.x}px, ${position.y}px)`,
                maxWidth: '500px',
                width: '90vw'
              }}
            >
              {/* 拖拽手柄 */}
              <div
                className="modal-drag-handle"
                onMouseDown={handleDragStart}
                onMouseMove={handleDragMove}
                onMouseUp={handleDragEnd}
                onMouseLeave={handleDragEnd}
              >
                <GripHorizontal size={20} />
                <span>拖拽移动</span>
              </div>

              <div className="modal-header">
                <Sparkles size={20} />
                <h3>AI 语言增强</h3>
                <button className="modal-close" onClick={() => setIsOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <div className="ai-features-grid">
                {AI_FEATURES.map((feature) => (
                  <motion.button
                    key={feature.id}
                    className={`ai-feature-card ${activeFeature === feature.id ? 'active' : ''}`}
                    onClick={() => handleAction(feature.id)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isProcessing}
                  >
                    <feature.icon size={24} />
                    <h4>{feature.name}</h4>
                    <p>{feature.desc}</p>
                    {isProcessing && activeFeature === feature.id && (
                      <Loader2 size={16} className="spin" />
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Results */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    className="ai-result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <h4>AI 生成结果</h4>
                    <p>{result}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Analysis Results */}
              <AnimatePresence>
                {analysisResult.emotion && (
                  <motion.div
                    className="ai-analysis"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <h4>文本分析结果</h4>
                    <div className="analysis-items">
                      <div className="analysis-item">
                        <span className="label">情感倾向</span>
                        <span className="value">{analysisResult.emotion}</span>
                      </div>
                      <div className="analysis-item">
                        <span className="label">主题分类</span>
                        <span className="value">{analysisResult.theme}</span>
                      </div>
                      <div className="analysis-item">
                        <span className="label">表达意图</span>
                        <span className="value">{analysisResult.intent}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
