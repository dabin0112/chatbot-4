-- 검색 키워드 테이블
CREATE TABLE IF NOT EXISTS search_keywords (
  id BIGSERIAL PRIMARY KEY,
  keyword TEXT NOT NULL,
  user_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 뉴스 기사 테이블
CREATE TABLE IF NOT EXISTS news_articles (
  id BIGSERIAL PRIMARY KEY,
  search_keyword_id BIGINT NOT NULL REFERENCES search_keywords(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  url TEXT NOT NULL,
  source_name TEXT,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(search_keyword_id, url)
);

-- 제품 테이블
CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  search_keyword_id BIGINT NOT NULL REFERENCES search_keywords(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  url TEXT,
  price TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 링크 테이블 (뉴스, 제품 외 기타 링크)
CREATE TABLE IF NOT EXISTS links (
  id BIGSERIAL PRIMARY KEY,
  search_keyword_id BIGINT NOT NULL REFERENCES search_keywords(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  link_type TEXT NOT NULL DEFAULT 'other' CHECK (link_type IN ('news', 'product', 'other')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성 (검색 성능 향상)
CREATE INDEX IF NOT EXISTS idx_search_keywords_keyword ON search_keywords(keyword);
CREATE INDEX IF NOT EXISTS idx_search_keywords_created_at ON search_keywords(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_articles_keyword_id ON news_articles(search_keyword_id);
CREATE INDEX IF NOT EXISTS idx_news_articles_created_at ON news_articles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_keyword_id ON products(search_keyword_id);
CREATE INDEX IF NOT EXISTS idx_links_keyword_id ON links(search_keyword_id);
CREATE INDEX IF NOT EXISTS idx_links_link_type ON links(link_type);

-- RLS (Row Level Security) 정책 설정 (선택사항)
-- ALTER TABLE search_keywords ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE products ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE links ENABLE ROW LEVEL SECURITY;

-- 공개 읽기 정책 (필요에 따라 수정)
-- CREATE POLICY "Allow public read access" ON search_keywords FOR SELECT USING (true);
-- CREATE POLICY "Allow public read access" ON news_articles FOR SELECT USING (true);
-- CREATE POLICY "Allow public read access" ON products FOR SELECT USING (true);
-- CREATE POLICY "Allow public read access" ON links FOR SELECT USING (true);
