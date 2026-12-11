export type ChatRole = 'assistant' | 'user'
export interface ChatMessageData {
  id: string
  role: ChatRole
  content: string
  demo?: boolean
}
export interface ChatRequest {
  messages: readonly ChatMessageData[]
  signal?: AbortSignal
}
export interface ChatResponse {
  content: string
  mode: 'demo' | 'live'
}
export interface ChatService {
  reply(request: ChatRequest): Promise<ChatResponse>
}
