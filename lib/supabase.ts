import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase 환경 변수가 설정되지 않았습니다.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 서버 사이드에서 사용할 클라이언트 (서비스 롤 키 사용)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey
)

// 데이터베이스 타입 정의
export interface SearchKeyword {
  id?: number
  keyword: string
  created_at?: string
  user_id?: string
}

export interface NewsArticle {
  id?: number
  search_keyword_id: number
  title: string
  description: string | null
  url: string
  source_name: string | null
  published_at: string | null
  created_at?: string
}

export interface Product {
  id?: number
  search_keyword_id: number
  name: string
  description: string | null
  url: string | null
  price: string | null
  image_url: string | null
  created_at?: string
}

export interface Link {
  id?: number
  search_keyword_id: number
  title: string
  url: string
  description: string | null
  link_type: 'news' | 'product' | 'other'
  created_at?: string
}
