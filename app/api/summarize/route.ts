import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(request: NextRequest) {
  try {
    const { articles } = await request.json()

    if (!articles || articles.length === 0) {
      return NextResponse.json(
        { error: '뉴스 기사가 필요합니다.' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY가 설정되지 않았습니다.' },
        { status: 500 }
      )
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' })

    // 뉴스 기사들을 텍스트로 변환
    const newsText = articles
      .map((article: any, index: number) => {
        return `${index + 1}. 제목: ${article.title}\n   내용: ${article.description || '내용 없음'}\n   출처: ${article.source?.name || '알 수 없음'}\n`
      })
      .join('\n')

    const prompt = `다음 뉴스 기사들을 읽고 한국어로 요약해주세요. 주요 내용과 핵심 포인트를 간결하게 정리해주세요.

${newsText}

위 뉴스 기사들을 종합적으로 요약해주세요:`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const summary = response.text()

    return NextResponse.json({ summary })
  } catch (error: any) {
    console.error('Summarization error:', error)
    return NextResponse.json(
      { error: '요약 생성 중 오류가 발생했습니다: ' + error.message },
      { status: 500 }
    )
  }
}
