// Em produção (atrás do Nginx HTTPS na porta 443), usa caminhos relativos /api/*
// Em desenvolvimento local (Vite na porta 5173), aponta para o FastAPI local na porta 8000
const API_BASE = import.meta.env.PROD
  ? '/api'
  : `http://${window.location.hostname}:8000`

export const CHAT_URL = `${API_BASE}/chat`
export const FEEDBACK_URL = `${API_BASE}/feedback`
