import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// 수집한 데이터 조회 (뉴스, 제품, 링크)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const keywordId = searchParams.get('keyword_id')
    const type = searchParams.get('type') // 'news', 'products', 'links', 'all'
    const limit = parseInt(searchParams.get('limit') || '50')

    if (!keywordId) {
      return NextResponse.json(
        { error: 'keyword_id가 필요합니다.' },
        { status: 400 }
      )
    }

    const results: any = {}

    // 뉴스 조회
    if (type === 'all' || type === 'news' || !type) {
      const { data: news, error: newsError } = await supabaseAdmin
        .from('news_articles')
        .select('*')
        .eq('search_keyword_id', keywordId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (newsError) {
        console.error('News fetch error:', newsError)
      } else {
        results.news = news || []
      }
    }

    // 제품 조회
    if (type === 'all' || type === 'products' || !type) {
      const { data: products, error: productsError } = await supabaseAdmin
        .from('products')
        .select('*')
        .eq('search_keyword_id', keywordId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (productsError) {
        console.error('Products fetch error:', productsError)
      } else {
        results.products = products || []
      }
    }

    // 링크 조회
    if (type === 'all' || type === 'links' || !type) {
      const { data: links, error: linksError } = await supabaseAdmin
        .from('links')
        .select('*')
        .eq('search_keyword_id', keywordId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (linksError) {
        console.error('Links fetch error:', linksError)
      } else {
        results.links = links || []
      }
    }

    return NextResponse.json(results)
  } catch (error: any) {
    console.error('Collected data fetch error:', error)
    return NextResponse.json(
      { error: '수집 데이터 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
