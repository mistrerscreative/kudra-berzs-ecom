export function stripDataUrl(b64: string): string
export function resolveGeminiApiKeys(env?: Record<string, string | undefined>): string[]
export function buildLampServerPrompt(opts?: {
  angle?: string
  mount?: string
  bulbStyle?: string
  bulbCount?: number
  ledLengthCm?: number
  cordLengthCm?: number
  backgroundStyle?: string
  customNotes?: string
}): string

interface ServerReq {
  method?: string
  headers?: Record<string, string | undefined>
  body?: Record<string, unknown>
}

interface ServerRes {
  setHeader(key: string, value: string): void
  status(code: number): ServerRes
  json(payload: unknown): unknown
  end(): unknown
}

export default function handler(req: ServerReq, res: ServerRes): Promise<unknown>
