import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, Lock, Check, X, Wifi, WifiOff, Eye, EyeOff, GripHorizontal, Download, Upload } from 'lucide-react'
import { config as appConfig } from '../config'

const CORRECT_PASSWORD = 'fz.123'

const AI_MODELS = [
  { id: 'glm-5', name: 'GLM-5', provider: '智谱AI', default: true },
  { id: 'mimo-v2.5-pro', name: 'MiMo Pro', provider: '小米', default: false },
  { id: 'mimo-v2.5-tts', name: 'MiMo TTS', provider: '小米', default: false },
  { id: 'qwen-max', name: 'Qwen-Max', provider: '阿里云', default: false },
  { id: 'qwen-plus', name: 'Qwen-Plus', provider: '阿里云', default: false },
  { id: 'deepseek-chat', name: 'DeepSeek-V3', provider: 'DeepSeek', default: false },
  { id: 'ernie-bot', name: '文心一言', provider: '百度', default: false },
  { id: 'hunyuan', name: '混元', provider: '腾讯', default: false },
  { id: 'custom', name: '自定义模型', provider: '其他', default: false }
]

interface ApiConfigData {
  apiKey: string
  selectedModel: string
  apiUrl: string
}

export function ApiConfig() {
  const [isOpen, setIsOpen] = useState(false)
  const [showPasswordInput, setShowPasswordInput] = useState(false)
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [config, setConfig] = useState<ApiConfigData>({
    apiKey: localStorage.getItem('mimo_api_key') || appConfig.defaultApiKey || '',
    selectedModel: localStorage.getItem('mimo_model') || appConfig.defaultModel || 'mimo-v2.5-tts',
    apiUrl: localStorage.getItem('mimo_api_url') || appConfig.defaultApiUrl || 'https://api.xiaomimimo.com/v1'
  })
  const [customModelId, setCustomModelId] = useState(localStorage.getItem('mimo_custom_model') || appConfig.defaultCustomModelId || '')
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')
  const [connectionMessage, setConnectionMessage] = useState('')

  // 拖拽相关状态
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  // 当弹窗打开时，重置位置到屏幕中心
  useEffect(() => {
    if (isOpen || showPasswordInput) {
      const centerX = window.innerWidth / 2 - 240 // 假设弹窗宽度约480px
      const centerY = window.innerHeight / 2 - 250 // 假设弹窗高度约500px
      setPosition({ x: centerX, y: Math.max(centerY, 80) })
    }
  }, [isOpen, showPasswordInput])

  useEffect(() => {
    const savedAuth = sessionStorage.getItem('api_config_auth')
    if (savedAuth === 'true') {
      setIsAuthenticated(true)
    }
  }, [])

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
    const maxX = window.innerWidth - 480
    const maxY = window.innerHeight - 500
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    })
  }

  // 处理拖拽结束
  const handleDragEnd = () => {
    setIsDragging(false)
  }

  const handlePasswordSubmit = () => {
    if (password === CORRECT_PASSWORD) {
      setIsAuthenticated(true)
      sessionStorage.setItem('api_config_auth', 'true')
      setShowPasswordInput(false)
      setPassword('')
    } else {
      alert('密码错误')
      setPassword('')
    }
  }

  const handleSave = () => {
    localStorage.setItem('mimo_api_key', config.apiKey)
    localStorage.setItem('mimo_model', config.selectedModel)
    localStorage.setItem('mimo_api_url', config.apiUrl)
    if (customModelId) {
      localStorage.setItem('mimo_custom_model', customModelId)
    }
    alert('配置已保存')
  }

  // 获取实际使用的模型ID
  const getEffectiveModel = () => {
    if (config.selectedModel === 'custom' && customModelId) {
      return customModelId
    }
    return config.selectedModel
  }

  const testConnection = async () => {
    setConnectionStatus('testing')
    setConnectionMessage('正在测试连接...')

    try {
      const response = await fetch(config.apiUrl + '/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        setConnectionStatus('success')
        setConnectionMessage('连接成功')
      } else {
        setConnectionStatus('error')
        setConnectionMessage(`连接失败: ${response.status}`)
      }
    } catch (error) {
      setConnectionStatus('error')
      setConnectionMessage('网络错误，请检查 API 地址')
    }
  }

  // 导出配置
  const exportConfig = () => {
    const configData = {
      apiKey: config.apiKey,
      selectedModel: config.selectedModel,
      apiUrl: config.apiUrl,
      customModelId: customModelId,
      exportTime: new Date().toISOString(),
      version: '1.0'
    }
    
    const json = JSON.stringify(configData, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = `mimo-api-config-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    
    URL.revokeObjectURL(url)
  }

  // 导入配置
  const importConfig = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    
    input.onchange = (e: any) => {
      const file = e.target.files[0]
      if (!file) return
      
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string)
          
          setConfig({
            apiKey: data.apiKey || '',
            selectedModel: data.selectedModel || 'glm-5',
            apiUrl: data.apiUrl || 'https://api.xiaomimimo.com/v1'
          })
          
          if (data.customModelId) {
            setCustomModelId(data.customModelId)
          }
          
          alert('配置导入成功！请记得点击"保存配置"按钮。')
        } catch (error) {
          alert('配置文件格式错误')
        }
      }
      
      reader.readAsText(file)
    }
    
    input.click()
  }

  return (
    <>
      {/* API Config Button */}
      <motion.button
        className="api-config-btn"
        onClick={() => {
          if (isAuthenticated) {
            setIsOpen(true)
          } else {
            setShowPasswordInput(true)
          }
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Settings size={18} />
        <span>API配置</span>
      </motion.button>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordInput && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPasswordInput(false)}
          >
            <motion.div
              className={`modal-content password-modal ${isDragging ? 'dragging' : ''}`}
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
                maxWidth: '360px',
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

              <div className="modal-header" style={{ marginTop: '-0.5rem' }}>
                <Lock size={20} />
                <h3>密码验证</h3>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="password-input"
                onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
              />
              <div className="modal-actions">
                <button className="btn-secondary" onClick={() => setShowPasswordInput(false)}>
                  取消
                </button>
                <button className="btn-primary" onClick={handlePasswordSubmit}>
                  确认
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* API Config Modal */}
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
              className={`modal-content config-modal ${isDragging ? 'dragging' : ''}`}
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
                maxWidth: '480px',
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

              <div className="modal-header" style={{ marginTop: '-0.5rem' }}>
                <Settings size={20} />
                <h3>API 配置</h3>
                <button className="modal-close" onClick={() => setIsOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <div className="config-form">
                {/* API Key */}
                <div className="form-group">
                  <label>API Key</label>
                  <div className="input-with-toggle">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={config.apiKey}
                      onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                      placeholder="请输入 API Key"
                      className="form-input"
                    />
                    <button
                      className="toggle-visibility"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* API URL */}
                <div className="form-group">
                  <label>API 地址</label>
                  <input
                    type="text"
                    value={config.apiUrl}
                    onChange={(e) => setConfig({ ...config, apiUrl: e.target.value })}
                    placeholder="https://api.xiaomimimo.com/v1"
                    className="form-input"
                  />
                </div>

                {/* Model Selection */}
                <div className="form-group">
                  <label>AI 模型</label>
                  <select
                    value={config.selectedModel}
                    onChange={(e) => setConfig({ ...config, selectedModel: e.target.value })}
                    className="form-select"
                  >
                    {AI_MODELS.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name} - {model.provider} {model.default ? '(默认)' : ''}
                      </option>
                    ))}
                  </select>
                  {config.selectedModel === 'custom' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{ marginTop: '0.75rem' }}
                    >
                      <input
                        type="text"
                        value={customModelId}
                        onChange={(e) => setCustomModelId(e.target.value)}
                        placeholder="请输入自定义模型ID，例如：gpt-4、claude-3等"
                        className="form-input"
                      />
                      <p style={{ 
                        fontSize: '0.75rem', 
                        color: 'var(--text-tertiary)', 
                        marginTop: '0.375rem',
                        marginLeft: '0.25rem'
                      }}>
                        当前有效模型: {getEffectiveModel()}
                      </p>
                    </motion.div>
                  )}
                </div>

                {/* Connection Test */}
                <div className="connection-test">
                  <button
                    className={`btn-test ${connectionStatus}`}
                    onClick={testConnection}
                    disabled={connectionStatus === 'testing'}
                  >
                    {connectionStatus === 'testing' ? (
                      <>测试中...</>
                    ) : connectionStatus === 'success' ? (
                      <><Check size={16} /> 连接成功</>
                    ) : connectionStatus === 'error' ? (
                      <><WifiOff size={16} /> 连接失败</>
                    ) : (
                      <><Wifi size={16} /> 测试连接</>
                    )}
                  </button>
                  {connectionMessage && (
                    <span className={`connection-message ${connectionStatus}`}>
                      {connectionMessage}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="modal-actions config-actions">
                  <div className="config-extra-actions">
                    <button className="btn-icon" onClick={exportConfig} title="导出配置">
                      <Download size={16} />
                      <span>导出</span>
                    </button>
                    <button className="btn-icon" onClick={importConfig} title="导入配置">
                      <Upload size={16} />
                      <span>导入</span>
                    </button>
                  </div>
                  <div className="config-main-actions">
                    <button className="btn-secondary" onClick={() => setIsOpen(false)}>
                      取消
                    </button>
                    <button className="btn-primary" onClick={handleSave}>
                      保存配置
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
