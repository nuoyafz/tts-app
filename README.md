# TTS 语音合成应用

一个功能强大的语音合成 Web 应用，集成了小米 MiMo TTS API 和 AI 增强功能，支持语音合成、音色设计、音色克隆以及科普视频自动生成。

## 功能特性

### 语音合成
- 支持小米 MiMo TTS API（mimo-v2.5-tts 系列）
- 多种音色可选：冰糖、茉莉、苏打、白桦、Mia、Chloe、Milo、Dean 等
- 支持情感标注和风格控制
- 音频在线播放和下载

### 音色设计
- AI 智能音色设计：根据文本内容自动生成匹配的音色描述
- 鸿蒙识别：AI 分析文本情感，推荐最适合的音色
- 热门音色模板快速选择
- 支持自定义音色参数调整

### 音色克隆
- 上传音频样本克隆任意音色
- 支持多个音色存档管理
- 无需重复上传，一次克隆永久使用

### AI 增强功能
- **文本优化**：AI 自动优化输入文本，修正语法错误、改善表达流畅度
- **风格识别**：分析文本情感特征，推荐适合的朗读风格
- **唱歌模式**：支持 (唱歌) 标签和多种情感/风格标签，实现专业级唱歌合成
- **音频标签**：支持插入呼吸声、停顿、咳嗽等细粒度控制

### 科普视频生成器
- 输入科普主题，AI 自动生成完整 PPT 内容结构
- 智能模板推荐：根据主题自动选择最适合的演示风格
- 智能音色推荐：根据内容情感基调推荐最佳配音音色
- PPT 预览功能：生成前可预览每页幻灯片效果
- 视频合成：PPT 页面 + 配音音频 + 转场效果
- 支持背景音乐添加

### 图片轮播
- 首页自动轮播宣传图
- 16:9 比例自适应
- 平滑过渡动画效果

### API 配置
- 支持多模型切换：阿里云通义千问、智谱 GLM、DeepSeek、百度文心、腾讯混元等
- 密码保护配置入口（密码：fz.123）
- 配置持久化存储，换浏览器无需重新配置
- API 连接状态在线测试

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 8
- **UI 动画**：Framer Motion
- **图标库**：Lucide React + Phosphor Icons
- **图片处理**：Sharp
- **语音合成**：小米 MiMo TTS API
- **AI 服务**：阿里云百炼（通义千问）

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装

```bash
# 克隆项目
git clone https://github.com/nuoyafz/tts-app.git
cd tts-app

# 安装依赖
npm install
```

### 配置

编辑 `src/config.ts` 文件，配置你的 API Key：

```typescript
export const config: AppConfig = {
  // AI 文本优化 API Key（阿里云 DashScope）
  defaultApiKey: '你的阿里云API Key',
  
  // TTS 语音合成 API Key（小米 MiMo）
  defaultTtsApiKey: '你的小米MiMo API Key',
  
  // 默认模型
  defaultModel: 'qwen3.6-35b-a3b',
  
  // AI API 地址
  defaultApiUrl: 'https://dashscope.aliyuncs.com/api/v1',
  
  // TTS API 地址
  defaultTtsApiUrl: 'https://api.xiaomimimo.com/v1',
}
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 生产构建

```bash
npm run build
```

构建产物在 `dist` 目录，可部署到任何静态托管服务。

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
tts-app/
├── public/                 # 静态资源
│   ├── images/            # 轮播图片
│   ── ppt-templates/     # PPT 模板文件
├── src/
│   ├── components/        # React 组件
│   │   ├── AiEnhancements.tsx      # AI 增强功能组件
│   │   ├── ApiConfig.tsx           # API 配置组件
│   │   ├── ImageCarousel.tsx       # 图片轮播组件
│   │   ├── RoseVineDecoration.tsx  # 装饰组件
│   │   └── ScienceVideoGenerator.tsx # 科普视频生成器
│   ├── services/          # API 服务
│   │   ├── ai.ts          # AI 服务（多模型支持）
│   │   ├── tts.ts         # TTS 语音合成服务
│   │   └── video.ts       # 视频生成服务
│   ├── App.tsx            # 主应用组件
│   ├── config.ts          # 全局配置文件
│   └── main.tsx           # 入口文件
├── scripts/               # 工具脚本
│   └── process-images.cjs # 图片处理脚本
└── package.json
```

## API 支持

### AI 模型

| 模型 | 提供商 | 前缀识别 |
|------|--------|----------|
| 通义千问 | 阿里云 | qwen / 千问 / 通义 |
| GLM | 智谱 AI | glm / zhipu / 智谱 |
| DeepSeek | DeepSeek | deepseek |
| 文心一言 | 百度 | ernie / 文心 |
| 混元 | 腾讯 | hunyuan / 混元 |

### TTS 音色

| 音色 | 类型 | 适用场景 |
|------|------|----------|
| 冰糖 | 温暖女声 | 亲切、温和的科普内容 |
| 茉莉 | 活泼女声 | 轻松、有趣的内容 |
| 苏打 | 沉稳男声 | 严肃、专业的内容 |
| 白桦 | 知性男声 | 深度、学术的内容 |
| Mia | 英文女声 | 英文内容合成 |
| Chloe | 英文女声 | 英文内容合成 |
| Milo | 英文男声 | 英文内容合成 |
| Dean | 英文男声 | 英文内容合成 |

## 唱歌模式

在文本开头添加 `(唱歌)` 标签即可启用唱歌模式：

```
(唱歌)原谅我这一生不羁放纵爱自由，也会怕有一天会跌倒
```

支持的风格标签：

- **基础情绪**：开心/悲伤/愤怒/恐惧/惊讶/兴奋/委屈/平静/冷漠
- **复合情绪**：怅然/欣慰/无奈/愧疚/释然/嫉妒/厌倦/忐忑/动情
- **整体语调**：温柔/高冷/活泼/严肃/慵懒/俏皮/深沉/干练/凌厉
- **音色定位**：磁性/醇厚/清亮/空灵/稚嫩/苍老/甜美/沙哑/醇雅
- **人设腔调**：夹子音/御姐音/正太音/大叔音/台湾腔
- **方言**：东北话/四川话/河南话/粤语

## 许可证

MIT License

## 作者

[nuoyafz](https://github.com/nuoyafz)

---

如有问题或建议，欢迎提交 Issue 或 Pull Request。
