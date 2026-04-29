# 세무지원 — 세금 신고현황 대시보드

세무사무실 세금 신고현황 관리 Next.js 풀스택 앱입니다.

## 빠른 시작

### 1. Node.js 설치
https://nodejs.org/ko/ 에서 **LTS 버전**을 설치하세요.

### 2. 의존성 설치
```bash
cd tax-filing-dashboard
npm install
```

### 3. DB 생성 + 샘플 데이터 삽입
```bash
npm run setup
```
> 내부적으로 `prisma db push` → `prisma/seed.ts` 실행

### 4. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속 → 자동으로 `/filings` 이동

---

## 구현된 기능

| 기능 | 설명 |
|---|---|
| **테이블 뷰** | 신고건 목록, 5단계 진행 스테퍼, D-Day 칩, 체크박스 다중선택, 수정/삭제 |
| **칸반 뷰** | 드래그 앤 드롭으로 단계 변경 → DB 즉시 반영 (낙관적 업데이트) |
| **캘린더 뷰** | 월별 마감일 시각화, 날짜 클릭 상세, 담당자 필터 |
| **요약 카드** | 5개 통계 카드 (DB 집계), 클릭 시 해당 조건 필터 적용 |
| **신고건 추가** | 폼 모달, react-hook-form + zod 유효성 검사, POST /api/filings |
| **신고건 수정** | 행 호버 시 수정 버튼, PATCH /api/filings/:id |
| **신고건 삭제** | 확인 다이얼로그 후 DELETE, 일괄 삭제 지원 |
| **필터/검색** | 세목·담당자·기간 필터, 검색어 → 서버 쿼리 |
| **Toast 알림** | 성공/실패/정보 알림 (우상단 슬라이드인) |
| **로딩 상태** | 스켈레톤 카드, 스피너 |
| **뷰 유지** | localStorage에 마지막 뷰 저장 |

## 기술 스택

| 영역 | 기술 |
|---|---|
| Framework | Next.js 14 App Router + TypeScript |
| Styling | Tailwind CSS |
| DB | SQLite (Prisma ORM) |
| 폼 검증 | react-hook-form + zod |
| 아이콘 | lucide-react |
| 날짜 | date-fns |

## API 엔드포인트

```
GET    /api/filings?taxType=&assigneeId=&q=&statusFilter=
POST   /api/filings
PATCH  /api/filings/:id
DELETE /api/filings/:id
PATCH  /api/filings/:id/status   ← 칸반 드래그
GET    /api/dashboard/summary
GET    /api/users
```
