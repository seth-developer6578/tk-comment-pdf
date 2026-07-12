/**
 * API Configuration
 * 
 * In development (localhost:5173), the Vite proxy forwards
 * /api/* requests to the Express server on port 3001.
 * 
 * In production, VITE_API_URL should be set to the Render
 * backend URL (e.g., https://tk-comment-pdf.onrender.com).
 * 
 * Set it in Vercel dashboard: Environment Variables → VITE_API_URL
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Build a full API URL
 * In dev: /api/comments/fetch (proxied to localhost:3001)
 * In prod: https://backend.com/api/comments/fetch
 */
export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

export default { apiUrl };
