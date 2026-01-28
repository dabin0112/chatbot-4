'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

interface NewsArticle {
  title: string
  description: string
  url: string
  publishedAt: string
  source: {
    name: string
  }
}

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface SearchKeyword {
  id: number
  keyword: string
  created_at: string
  news_count?: number
  products_count?: number
  links_count?: number
}

interface CollectedData {
  news?: any[]
  products?: any[]
  links?: any[]
}

export default function Home() {
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [news, setNews] = useState<NewsArticle[]>([])
  const [summary, setSummary] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchHistory, setSearchHistory] = useState<SearchKeyword[]>([])
  const [selectedKeyword, setSelectedKeyword] = useState<number | null>(null)
  const [collectedData, setCollectedData] = useState<CollectedData>({})
  const [showHistory, setShowHistory] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)

  // 검색 이력 로드
  const loadSearchHistory = async () => {
    setHistoryLoading(true)
    try {
      const response = await fetch('/api/history?limit=20')
      if (response.ok) {
        const data = await response.json()
        setSearchHistory(data.keywords || [])
      }
    } catch (err) {
      console.error('History load error:', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  // 수집 데이터 로드
  const loadCollectedData = async (keywordId: number) => {
    try {
      const response = await fetch(`/api/collected?keyword_id=${keywordId}&type=all`)
      if (response.ok) {
        const data = await response.json()
        setCollectedData(data)
      }
    } catch (err) {
      console.error('Collected data load error:', err)
    }
  }

  // 컴포넌트 마운트 시 검색 이력 로드
  useEffect(() => {
    loadSearchHistory()
  }, [])

  // 키워드 선택 시 수집 데이터 로드
  useEffect(() => {
    if (selectedKeyword) {
      loadCollectedData(selectedKeyword)
    }
  }, [selectedKeyword])

  const searchNews = async () => {
    if (!keyword.trim()) {
      setError('키워드를 입력해주세요.')
      return
    }

    setLoading(true)
    setError('')
    setNews([])
    setSummary('')
    setMessages([])
    setSelectedKeyword(null)
    setCollectedData({})

    try {
      // 뉴스 검색
      const newsResponse = await fetch(`/api/news?keyword=${encodeURIComponent(keyword)}`)
      if (!newsResponse.ok) {
        throw new Error('뉴스 검색에 실패했습니다.')
      }
      const newsData = await newsResponse.json()
      setNews(newsData.articles || [])

      // 검색 이력 새로고침
      if (newsData.searchKeywordId) {
        setSelectedKeyword(newsData.searchKeywordId)
        loadSearchHistory()
      }

      // 뉴스 요약
      if (newsData.articles && newsData.articles.length > 0) {
        const summaryResponse = await fetch('/api/summarize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ articles: newsData.articles }),
        })
        if (summaryResponse.ok) {
          const summaryData = await summaryResponse.json()
          setSummary(summaryData.summary)
          
          // 초기 환영 메시지 추가
          setMessages([{
            role: 'assistant',
            content: `안녕하세요! "${keyword}"에 대한 뉴스를 검색했습니다. ${newsData.articles.length}개의 뉴스를 찾았습니다. 뉴스에 대해 궁금한 점이 있으시면 물어보세요!`
          }])
        }
      }
    } catch (err: any) {
      setError(err.message || '오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!chatInput.trim() || !news.length) return

    const userMessage: Message = {
      role: 'user',
      content: chatInput,
    }
    setMessages(prev => [...prev, userMessage])
    setChatInput('')
    setChatLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          articles: news,
          keyword,
        }),
      })

      if (!response.ok) {
        throw new Error('챗봇 응답에 실패했습니다.')
      }

      const data = await response.json()
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response,
      }])
    } catch (err: any) {
      setError(err.message || '채팅 중 오류가 발생했습니다.')
    } finally {
      setChatLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h1>📰 뉴스 챗봇</h1>
            <p style={{ color: '#666', marginTop: '8px' }}>
              키워드를 입력하면 관련 뉴스를 검색하고, 요약하며, 대화할 수 있습니다.
            </p>
          </div>
          <button
            className={styles.btnSecondary}
            onClick={() => {
              setShowHistory(!showHistory)
              if (!showHistory) {
                loadSearchHistory()
              }
            }}
          >
            {showHistory ? '검색하기' : '📚 검색 이력'}
          </button>
        </div>

        {!showHistory ? (
          <>
            <div className={styles.inputGroup}>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchNews()}
                placeholder="검색할 키워드를 입력하세요 (예: 인공지능, 기술, 경제)"
                disabled={loading}
              />
              <button
                className={styles.btnPrimary}
                onClick={searchNews}
                disabled={loading}
              >
                {loading ? '검색 중...' : '뉴스 검색'}
              </button>
            </div>
          </>
        ) : (
          <div className={styles.historySection}>
            <h2 style={{ marginBottom: '16px', color: '#333' }}>📚 검색 이력</h2>
            {historyLoading ? (
              <div className={styles.loading}>로딩 중...</div>
            ) : searchHistory.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>
                검색 이력이 없습니다.
              </p>
            ) : (
              <div className={styles.historyList}>
                {searchHistory.map((item) => (
                  <div
                    key={item.id}
                    className={`${styles.historyItem} ${selectedKeyword === item.id ? styles.active : ''}`}
                    onClick={() => {
                      setSelectedKeyword(item.id)
                      setKeyword(item.keyword)
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h3 style={{ margin: 0, color: '#333' }}>{item.keyword}</h3>
                        <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#999' }}>
                          {new Date(item.created_at).toLocaleString('ko-KR')}
                        </p>
                      </div>
                      <div className={styles.counts}>
                        {item.news_count !== undefined && (
                          <span className={styles.countBadge}>📰 {item.news_count}</span>
                        )}
                        {item.products_count !== undefined && (
                          <span className={styles.countBadge}>🛍️ {item.products_count}</span>
                        )}
                        {item.links_count !== undefined && (
                          <span className={styles.countBadge}>🔗 {item.links_count}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedKeyword && (
              <div className={styles.collectedSection}>
                <h3 style={{ marginBottom: '16px', color: '#333' }}>수집된 데이터</h3>
                
                {collectedData.news && collectedData.news.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ color: '#667eea', marginBottom: '12px' }}>📰 뉴스 ({collectedData.news.length}개)</h4>
                    <div className={styles.collectedList}>
                      {collectedData.news.map((item: any, idx: number) => (
                        <div key={idx} className={styles.collectedItem}>
                          <h5>{item.title}</h5>
                          {item.description && <p>{item.description}</p>}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              원문 보기 →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {collectedData.products && collectedData.products.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ color: '#667eea', marginBottom: '12px' }}>🛍️ 제품 ({collectedData.products.length}개)</h4>
                    <div className={styles.collectedList}>
                      {collectedData.products.map((item: any, idx: number) => (
                        <div key={idx} className={styles.collectedItem}>
                          <h5>{item.name}</h5>
                          {item.description && <p>{item.description}</p>}
                          {item.price && <p style={{ fontWeight: 'bold', color: '#667eea' }}>가격: {item.price}</p>}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              제품 보기 →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {collectedData.links && collectedData.links.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ color: '#667eea', marginBottom: '12px' }}>🔗 링크 ({collectedData.links.length}개)</h4>
                    <div className={styles.collectedList}>
                      {collectedData.links.map((item: any, idx: number) => (
                        <div key={idx} className={styles.collectedItem}>
                          <h5>{item.title}</h5>
                          {item.description && <p>{item.description}</p>}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              링크 보기 →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(!collectedData.news || collectedData.news.length === 0) &&
                 (!collectedData.products || collectedData.products.length === 0) &&
                 (!collectedData.links || collectedData.links.length === 0) && (
                  <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>
                    수집된 데이터가 없습니다.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {error && <div className={styles.error}>{error}</div>}

        {!showHistory && (
          <>
            {loading && (
              <div className={styles.loading}>
                <p>뉴스를 검색하고 요약하는 중...</p>
              </div>
            )}

        {summary && (
          <div className={styles.summarySection}>
            <h2>📋 뉴스 요약</h2>
            <p>{summary}</p>
          </div>
        )}

        {news.length > 0 && (
          <>
            <div className={styles.newsList}>
              <h2 style={{ marginBottom: '16px', color: '#333' }}>
                📰 검색된 뉴스 ({news.length}개)
              </h2>
              {news.map((article, index) => (
                <div key={index} className={styles.newsItem}>
                  <h3>{article.title}</h3>
                  {article.description && (
                    <p>{article.description}</p>
                  )}
                  <div className={styles.newsMeta}>
                    {article.source?.name && <span>출처: {article.source.name}</span>}
                    {article.publishedAt && (
                      <span>
                        {new Date(article.publishedAt).toLocaleDateString('ko-KR')}
                      </span>
                    )}
                  </div>
                  {article.url && (
                    <a href={article.url} target="_blank" rel="noopener noreferrer">
                      원문 보기 →
                    </a>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.card} style={{ marginTop: '20px' }}>
              <h2 style={{ marginBottom: '16px', color: '#333' }}>💬 뉴스에 대해 대화하기</h2>
              <div className={styles.chatContainer}>
                <div className={styles.chatMessages}>
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`${styles.message} ${styles[msg.role]}`}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className={`${styles.message} ${styles.assistant}`}>
                      답변을 생성하는 중...
                    </div>
                  )}
                </div>
                <div className={styles.chatInputGroup}>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="뉴스에 대해 질문하세요..."
                    disabled={chatLoading}
                  />
                  <button onClick={sendMessage} disabled={chatLoading}>
                    전송
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
          </>
        )}
      </div>
    </div>
  )
}
