/**
 * ============================================
 *  全局配置文件
 * ============================================
 * 
 * 在这里配置 API Key 和默认参数。
 * 配置后无论换什么浏览器/设备，都会自动使用这里的配置。
 * 
 * 修改后保存文件，页面会自动刷新。
 */

export interface AppConfig {
  /** 
   * 默认 API Key（用于 AI 文本优化，阿里云/智谱等）
   * 留空 "" 表示需要在界面中手动输入
   */
  defaultApiKey: string
  
  /**
   * TTS API Key（用于小米 MiMo 语音合成）
   * 留空 "" 表示需要在界面中手动输入
   */
  defaultTtsApiKey: string
  
  /**
   * 默认使用的模型
   */
  defaultModel: string
  
  /**
   * 默认 API 地址
   */
  defaultApiUrl: string
  
  /**
   * 默认 TTS API 地址
   */
  defaultTtsApiUrl: string
  
  /**
   * 自定义模型 ID
   */
  defaultCustomModelId: string
  
  /**
   * 是否允许用户在界面中覆盖此配置
   */
  allowUserOverride: boolean
}

// ============================================
//  👇 在这里修改你的配置 👇
// ============================================
export const config: AppConfig = {
  // AI 文本优化 API Key（阿里云 DashScope）
  defaultApiKey: 'sk-32554892bdf74eda97f66d41ff87290e',
  
  // TTS 语音合成 API Key（小米 MiMo）
  defaultTtsApiKey: 'sk-c0vv4sdbfvgcpyy0sam7fiqbikz3347aawm91th5fls9ponq',
  
  // 默认模型
  defaultModel: 'qwen3.6-35b-a3b',
  
  // AI API 地址（阿里云百炼官方地址）
  defaultApiUrl: 'https://dashscope.aliyuncs.com/api/v1',
  
  // TTS API 地址
  defaultTtsApiUrl: 'https://api.xiaomimimo.com/v1',
  
  // 自定义模型 ID
  defaultCustomModelId: '',
  
  // 允许用户在界面中修改
  allowUserOverride: true
}
