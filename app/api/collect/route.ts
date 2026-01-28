import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// 제품 또는 링크 수집 (POST)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { keyword_id, type, data } = body

    if (!keyword_id || !type || !data) {
      return NextResponse.json(
        { error: 'keyword_id, type, data가 필요합니다.' },
        { status: 400 }
      )
    }

    if (type === 'product') {
      const { name, description, url, price, image_url } = data
      
      if (!name) {
        return NextResponse.json(
          { error: '제품명(name)이 필요합니다.' },
          { status: 400 }
        )
      }

      const { data: product, error: productError } = await supabaseAdmin
        .from('products')
        .insert({
          search_keyword_id: keyword_id,
          name,
          description: description || null,
          url: url || null,
          price: price || null,
          image_url: image_url || null,
        })
        .select()
        .single()

      if (productError) {
        throw productError
      }

      return NextResponse.json({ success: true, product })
    } else if (type === 'link') {
      const { title, url, description, link_type } = data
      
      if (!title || !url) {
        return NextResponse.json(
          { error: '제목(title)과 URL이 필요합니다.' },
          { status: 400 }
        )
      }

      const { data: link, error: linkError } = await supabaseAdmin
        .from('links')
        .insert({
          search_keyword_id: keyword_id,
          title,
          url,
          description: description || null,
          link_type: link_type || 'other',
        })
        .select()
        .single()

      if (linkError) {
        throw linkError
      }

      return NextResponse.json({ success: true, link })
    } else {
      return NextResponse.json(
        { error: '지원하지 않는 타입입니다. (product 또는 link)' },
        { status: 400 }
      )
    }
  } catch (error: any) {
    console.error('Collect error:', error)
    return NextResponse.json(
      { error: '데이터 수집 중 오류가 발생했습니다: ' + error.message },
      { status: 500 }
    )
  }
}
