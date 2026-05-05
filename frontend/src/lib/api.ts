import { API_BASE_URL } from './config'

// Backend API bilan ishlash uchun yagona helper.
// Har bir tool shu funksiyani ishlatadi — xato ko'rinishi va headers'lar bir xil bo'ladi.

export class ApiError extends Error {
  status: number
  body: unknown

  constructor(status: number, message: string, body: unknown) {
    super(message)
    this.status = status
    this.body = body
  }
}

// Backend xatolari odatda { message, fields? } ko'rinishida keladi.
type ApiErrorBody = {
  message?: string
  fields?: Record<string, string>
}

export async function apiPost<TReq, TRes>(path: string, body: TReq): Promise<TRes> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  // 200 emasligi xato deganidir — javobni o'qib, xato chiqaramiz
  if (!res.ok) {
    let parsed: ApiErrorBody | null = null
    try {
      parsed = (await res.json()) as ApiErrorBody
    } catch {
      // body matn bo'lishi mumkin — e'tibor bermaymiz
    }
    const message = parsed?.message ?? `So'rovda xatolik: ${res.status}`
    throw new ApiError(res.status, message, parsed)
  }

  return (await res.json()) as TRes
}
