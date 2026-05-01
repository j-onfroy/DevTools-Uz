// API'ning asosiy URL'i.
// Dev rejimda — bo'sh string (Vite proxy /api/* ni :8080'ga yo'naltiradi).
// Prod build'da — VITE_API_URL build vaqtida o'rnatiladi (Dockerfile ARG orqali).
export const API_BASE_URL = import.meta.env.VITE_API_URL || ''
