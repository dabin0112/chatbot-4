import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const keyword = searchParams.get('keyword')

    if (!keyword) {
      return NextResponse.json(
        { error: '키워드가 필요합니다.' },
        { status: 400 }
      )
    }

    // NewsAPI를 사용하여 뉴스 검색
    // 무료 티어에서는 한국어 뉴스가 제한적일 수 있으므로, 
    // 여러 소스를 시도하거나 대체 API를 사용할 수 있습니다.
    
    // NewsAPI 사용 (무료 티어: 100 requests/day)
    const newsApiKey = process.env.NEWS_API_KEY
    let articles: any[] = []

    if (newsApiKey) {
      try {
        const response = await fetch(
          `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&language=ko&sortBy=publishedAt&pageSize=10&apiKey=${newsApiKey}`
        )
        const data = await response.json()
        if (data.articles) {
          articles = data.articles
        }
      } catch (err) {
        console.error('NewsAPI error:', err)
      }
    }

    // NewsAPI가 없거나 실패한 경우, 대체 방법 사용
    // 실제 프로덕션에서는 더 나은 뉴스 소스를 사용하거나
    // 여러 API를 조합하여 사용하는 것이 좋습니다.
    
    if (articles.length === 0) {
      // Mock 데이터 (개발/테스트용)
      // 실제로는 다른 뉴스 API를 사용하거나 웹 스크래핑을 고려할 수 있습니다
      articles = [
        {
          title: `${keyword} 관련 최신 뉴스 1`,
          description: `${keyword}에 대한 최신 동향과 분석입니다.`,
          url: 'https://example.com/news1',
          publishedAt: new Date().toISOString(),
          source: { name: '뉴스 소스 1' }
        },
        {
          title: `${keyword} 관련 최신 뉴스 2`,
          description: `${keyword}의 영향과 전망에 대해 다룹니다.`,
          url: 'https://example.com/news2',
          publishedAt: new Date().toISOString(),
          source: { name: '뉴스 소스 2' }
        }
      ]
      
      // 실제로는 여기에 다른 뉴스 API를 호출하거나
      // RSS 피드를 파싱하는 등의 방법을 사용할 수 있습니다
    }

    // Supabase에 검색 키워드 저장
    let searchKeywordId: number | null = null
    try {
      const { data: keywordData, error: keywordError } = await supabaseAdmin
        .from('search_keywords')
        .insert({ keyword })
        .select()
        .single()

      if (keywordError && !keywordError.message.includes('duplicate')) {
        console.error('Keyword insert error:', keywordError)
      } else if (keywordData) {
        searchKeywordId = keywordData.id
      }
    } catch (err) {
      console.error('Supabase keyword save error:', err)
    }

    // Supabase에 뉴스 기사 저장
    if (searchKeywordId && articles.length > 0) {
      try {
        const newsToInsert = articles.map((article) => ({
          search_keyword_id: searchKeywordId,
          title: article.title || '',
          description: article.description || null,
          url: article.url || '',
          source_name: article.source?.name || null,
          published_at: article.publishedAt || null,
        }))

        const { error: newsError } = await supabaseAdmin
          .from('news_articles')
          .upsert(newsToInsert, {
            onConflict: 'search_keyword_id,url',
            ignoreDuplicates: false,
          })

        if (newsError) {
          console.error('News articles insert error:', newsError)
        }
      } catch (err) {
        console.error('Supabase news save error:', err)
      }
    }

    return NextResponse.json({ 
      articles,
      searchKeywordId 
    })
  } catch (error: any) {
    console.error('News search error:', error)
    return NextResponse.json(
      { error: '뉴스 검색 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
