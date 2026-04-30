const API_BASE = 'http://localhost:3001/api'

export interface VideoGenRequest {
  topic: string
  slides: Array<{
    type: string
    title: string
    subtitle?: string
    content: string[]
    script: string
    duration: number
  }>
  voice: string
  theme: string
  apiKey: string
}

export interface VideoTask {
  id: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  progress: number
  phase: string
  videoUrl?: string
  error?: string
  createdAt: string
  completedAt?: string
}

export async function submitVideoGeneration(request: VideoGenRequest): Promise<{ taskId: string; status: string }> {
  const response = await fetch(`${API_BASE}/video/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to submit video generation')
  }

  return response.json()
}

export async function getVideoStatus(taskId: string): Promise<VideoTask> {
  const response = await fetch(`${API_BASE}/video/status/${taskId}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to get task status')
  }

  return response.json()
}

export function getVideoDownloadUrl(taskId: string): string {
  return `http://localhost:3001/outputs/${taskId}.mp4`
}
