import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(request: NextRequest) {
  try {
    const { messages, articles, keyword } = await request.json()

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: '메시지가 필요합니다.' },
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

    // 뉴스 기사들을 컨텍스트로 포함
    const newsContext = articles
      .map((article: any, index: number) => {
        return `${index + 1}. 제목: ${article.title}\n   내용: ${article.description || '내용 없음'}\n   출처: ${article.source?.name || '알 수 없음'}\n   링크: ${article.url || ''}\n`
      })
      .join('\n')

    // 대화 히스토리를 포맷팅
    const conversationHistory = messages
      .slice(-10) // 최근 10개 메시지만 사용 (토큰 제한 고려)
      .map((msg: any) => {
        if (msg.role === 'user') {
          return `사용자: ${msg.content}`
        } else {
          return `챗봇: ${msg.content}`
        }
      })
      .join('\n')

    const lastUserMessage = messages[messages.length - 1]?.content || ''

    const prompt = `당신은 "${keyword}"에 대한 뉴스를 검색한 사용자와 대화하는 챗봇입니다. 
다음 뉴스 기사들을 참고하여 사용자의 질문에 답변해주세요. 
뉴스 기사에 없는 내용에 대해서는 명확히 모른다고 말하고, 뉴스 기사에 있는 내용을 바탕으로 답변해주세요.

=== 검색된 뉴스 기사들 ===
${newsContext}

=== 대화 히스토리 ===
${conversationHistory}

사용자의 최신 질문: ${lastUserMessage}

위 뉴스 기사들을 참고하여 사용자의 질문에 친절하고 정확하게 답변해주세요. 한국어로 답변해주세요.`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const chatResponse = response.text()

    return NextResponse.json({ response: chatResponse })
  } catch (error: any) {
    console.error('Chat error:', error)
    return NextResponse.json(
      { error: '채팅 응답 생성 중 오류가 발생했습니다: ' + error.message },
      { status: 500 }
    )
  }
}
