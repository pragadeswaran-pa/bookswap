// Base API URL used across the app (images + HTTP)
export const BASE_URL = 'http://localhost:5000'

export const env = {
  apiUrl: import.meta.env.VITE_API_URL || BASE_URL,
}

// Reusable helper for image URLs with a safe fallback
export function toImageUrl(imagePath?: string | null) {
  if (!imagePath) return '' // fallback: browser simply won't render the img
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath
  if (imagePath.startsWith('/')) return `${BASE_URL}${imagePath}`
  return `${BASE_URL}/${imagePath}`
}

