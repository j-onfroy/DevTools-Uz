import { useEffect, useState } from 'react'

// Qiymatni belgilangan kechikish bilan «debounce» qiladi.
// Foydalanuvchi yozayotganda har bir bosishda emas,
// to'xtaganidan `delay` ms keyin yangi qiymat qaytariladi.
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
