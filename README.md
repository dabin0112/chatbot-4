# 뉴스 챗봇

키워드를 입력하면 관련 뉴스를 검색하고, 요약하며, 대화할 수 있는 챗봇 애플리케이션입니다.

## 기능

- 🔍 키워드 기반 뉴스 검색 (최대 10개)
- 📋 뉴스 자동 요약 (Google Gemini API 사용)
- 💬 뉴스 기반 대화형 챗봇
- 💾 Supabase를 활용한 검색 이력 및 수집 데이터 관리
- 📚 검색 키워드, 뉴스, 제품, 링크 데이터베이스 저장 및 조회

## 기술 스택

- **Next.js 14** - React 프레임워크
- **TypeScript** - 타입 안정성
- **Google Gemini API** - AI 요약 및 챗봇
- **Supabase** - 데이터베이스 및 백엔드
- **NewsAPI** - 뉴스 검색 (선택사항)

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. Supabase 데이터베이스 설정

1. [Supabase](https://supabase.com)에 가입하고 새 프로젝트를 생성합니다.
2. 프로젝트 대시보드에서 **SQL Editor**로 이동합니다.
3. `supabase/migrations/001_initial_schema.sql` 파일의 내용을 복사하여 실행합니다.
4. 프로젝트 설정에서 **API Settings**로 이동하여 다음 정보를 확인합니다:
   - Project URL
   - anon/public key
   - service_role key (서버 사이드에서만 사용)

### 3. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 변수를 설정하세요:

```env
GEMINI_API_KEY=your_gemini_api_key_here
NEWS_API_KEY=your_news_api_key_here  # 선택사항

# Supabase 설정
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## Vercel 배포

### 1. Vercel에 프로젝트 연결

1. [Vercel](https://vercel.com)에 로그인합니다.
2. "Add New Project"를 클릭합니다.
3. GitHub 저장소를 선택하거나 프로젝트를 업로드합니다.

### 2. 환경 변수 설정

프로젝트 설정에서 Environment Variables를 추가합니다:

1. 프로젝트 대시보드에서 **Settings** > **Environment Variables**로 이동
2. 다음 환경 변수를 추가합니다:
   - **Key**: `GEMINI_API_KEY`
     **Value**: `AIzaSyC-TXmb9ywegUNznedRJD0fGVX9pY1oME0` (또는 본인의 API 키)
     **Environment**: Production, Preview, Development 모두 선택
   
   - **Key**: `NEWS_API_KEY` (선택사항)
     **Value**: 본인의 NewsAPI 키
     **Environment**: Production, Preview, Development 모두 선택
   
   - **Key**: `NEXT_PUBLIC_SUPABASE_URL`
     **Value**: Supabase 프로젝트 URL
     **Environment**: Production, Preview, Development 모두 선택
   
   - **Key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     **Value**: Supabase anon/public key
     **Environment**: Production, Preview, Development 모두 선택
   
   - **Key**: `SUPABASE_SERVICE_ROLE_KEY`
     **Value**: Supabase service_role key
     **Environment**: Production, Preview, Development 모두 선택

3. **Save**를 클릭합니다.

### 3. 배포

```bash
# Vercel CLI 사용
npm i -g vercel
vercel

# 또는 GitHub에 푸시하면 자동 배포됩니다
git push origin main
```

### 4. 배포 확인

배포가 완료되면 Vercel이 제공하는 URL에서 애플리케이션을 확인할 수 있습니다.

## API 키 발급

### Google Gemini API

1. [Google AI Studio](https://makersuite.google.com/app/apikey)에 접속
2. API 키 생성
3. 생성된 키를 `GEMINI_API_KEY` 환경 변수에 설정

### NewsAPI (선택사항)

1. [NewsAPI](https://newsapi.org/)에 가입
2. 무료 티어 API 키 발급 (일일 100 요청)
3. 생성된 키를 `NEWS_API_KEY` 환경 변수에 설정

### Supabase

1. [Supabase](https://supabase.com)에 가입
2. 새 프로젝트 생성
3. SQL Editor에서 마이그레이션 파일 실행 (`supabase/migrations/001_initial_schema.sql`)
4. API Settings에서 URL과 키 확인
5. 환경 변수에 설정

## 데이터베이스 구조

프로젝트는 다음 테이블을 사용합니다:

- **search_keywords**: 검색한 키워드 저장
- **news_articles**: 수집한 뉴스 기사 저장
- **products**: 수집한 제품 정보 저장
- **links**: 수집한 링크 저장

각 검색 키워드는 여러 뉴스, 제품, 링크와 연결됩니다.

## 주의사항

- NewsAPI가 없거나 실패할 경우, 기본 Mock 데이터가 표시됩니다.
- 실제 프로덕션 환경에서는 더 안정적인 뉴스 소스를 사용하는 것을 권장합니다.
- API 키는 절대 공개 저장소에 커밋하지 마세요.
- Supabase의 service_role key는 서버 사이드에서만 사용되며, 클라이언트에 노출되지 않도록 주의하세요.

## 라이선스

MIT
