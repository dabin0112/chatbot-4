import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// 검색 이력 조회
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // 최근 검색 키워드 조회
    const { data: keywords, error: keywordsError } = await supabaseAdmin
      .from('search_keywords')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (keywordsError) {
      throw keywordsError
    }

    // 각 키워드에 대한 뉴스, 제품, 링크 개수 조회
    const keywordsWithCounts = await Promise.all(
      (keywords || []).map(async (keyword) => {
        const [newsCount, productsCount, linksCount] = await Promise.all([
          supabaseAdmin
            .from('news_articles')
            .select('id', { count: 'exact', head: true })
            .eq('search_keyword_id', keyword.id),
          supabaseAdmin
            .from('products')
            .select('id', { count: 'exact', head: true })
            .eq('search_keyword_id', keyword.id),
          supabaseAdmin
            .from('links')
            .select('id', { count: 'exact', head: true })
            .eq('search_keyword_id', keyword.id),
        ])

        return {
          ...keyword,
          news_count: newsCount.count || 0,
          products_count: productsCount.count || 0,
          links_count: linksCount.count || 0,
        }
      })
    )

    return NextResponse.json({ keywords: keywordsWithCounts })
  } catch (error: any) {
    console.error('History fetch error:', error)
    return NextResponse.json(
      { error: '검색 이력 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
