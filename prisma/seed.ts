import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const USERS = [
  { id: 'u1', name: '김민준', role: 'accountant', email: 'minjun@tax.co.kr', avatarColor: '#2d5fd9', avgProcessingDays: 3.2, rating: 4.9 },
  { id: 'u2', name: '이서연', role: 'accountant', email: 'seoyeon@tax.co.kr', avatarColor: '#12b76a', avgProcessingDays: 4.1, rating: 4.6 },
  { id: 'u3', name: '박지후', role: 'staff', email: 'jihoo@tax.co.kr', avatarColor: '#f79009', avgProcessingDays: 5.2, rating: 4.2 },
  { id: 'u4', name: '최수아', role: 'staff', email: 'sua@tax.co.kr', avatarColor: '#7a5af8', avgProcessingDays: 4.8, rating: 4.5 },
  { id: 'u5', name: '정하은', role: 'admin', email: 'haeun@tax.co.kr', avatarColor: '#ec4a99', avgProcessingDays: 3.8, rating: 4.7 },
]

const CLIENTS = [
  { id: 'cl1',  name: '(주)한빛전자',   bizNo: '123-45-67890', representative: '김한빛', industry: 'IT/소프트웨어', type: 'corporate', assigneeId: 'u1', contractDate: new Date('2021-05-10'), status: 'active', region: '서울 강남' },
  { id: 'cl2',  name: '홍길동세무사무소', bizNo: '234-56-78901', representative: '홍길동', industry: '서비스업',      type: 'individual', assigneeId: 'u2', contractDate: new Date('2020-03-15'), status: 'active', region: '서울 서초' },
  { id: 'cl3',  name: '(유)그린마켓',   bizNo: '345-67-89012', representative: '이그린', industry: '도소매',        type: 'individual', assigneeId: 'u3', contractDate: new Date('2022-01-20'), status: 'active', region: '경기 분당' },
  { id: 'cl4',  name: '(주)블루오션',   bizNo: '456-78-90123', representative: '박블루', industry: '제조업',        type: 'corporate',  assigneeId: 'u1', contractDate: new Date('2019-08-05'), status: 'active', region: '인천 남동' },
  { id: 'cl5',  name: '나홀로컨설팅',   bizNo: '567-89-01234', representative: '최나홀', industry: 'IT/소프트웨어', type: 'individual', assigneeId: 'u4', contractDate: new Date('2023-03-12'), status: 'active', region: '서울 마포' },
  { id: 'cl6',  name: '(주)스마트팩토리', bizNo: '678-90-12345', representative: '정스마트', industry: '제조업',  type: 'corporate',  assigneeId: 'u2', contractDate: new Date('2020-11-30'), status: 'active', region: '경기 화성' },
  { id: 'cl7',  name: '행복한빵집',     bizNo: '789-01-23456', representative: '이행복', industry: '음식점',       type: 'individual', assigneeId: 'u3', contractDate: new Date('2022-06-01'), status: 'active', region: '서울 송파' },
  { id: 'cl8',  name: '(주)퓨처테크',  bizNo: '890-12-34567', representative: '김퓨처', industry: 'IT/소프트웨어', type: 'corporate',  assigneeId: 'u5', contractDate: new Date('2018-09-14'), status: 'active', region: '서울 강남' },
  { id: 'cl9',  name: '맛있는식당',    bizNo: '901-23-45678', representative: '박맛있', industry: '음식점',        type: 'individual', assigneeId: 'u1', contractDate: new Date('2023-07-22'), status: 'active', region: '서울 종로' },
  { id: 'cl10', name: '(주)클린에너지', bizNo: '012-34-56789', representative: '최클린', industry: '서비스업',    type: 'corporate',  assigneeId: 'u4', contractDate: new Date('2021-12-01'), status: 'active', region: '경기 수원' },
  { id: 'cl11', name: '소망디자인',    bizNo: '123-45-67891', representative: '이소망', industry: '서비스업',      type: 'individual', assigneeId: 'u2', contractDate: new Date('2022-09-15'), status: 'active', region: '서울 홍대' },
  { id: 'cl12', name: '(주)럭키물산',  bizNo: '234-56-78902', representative: '박럭키', industry: '도소매',        type: 'corporate',  assigneeId: 'u5', contractDate: new Date('2020-04-28'), status: 'active', region: '부산 해운대' },
  { id: 'cl13', name: '대한건설(주)',  bizNo: '345-67-89013', representative: '김대한', industry: '건설업',        type: 'corporate',  assigneeId: 'u1', contractDate: new Date('2017-02-10'), status: 'inactive', region: '서울 여의도' },
  { id: 'cl14', name: '미래식품',      bizNo: '456-78-90124', representative: '이미래', industry: '음식점',        type: 'individual', assigneeId: 'u3', contractDate: new Date('2023-01-05'), status: 'active', region: '경기 일산' },
  { id: 'cl15', name: '(주)그린테크', bizNo: '567-89-01235', representative: '박그린', industry: 'IT/소프트웨어', type: 'corporate',  assigneeId: 'u2', contractDate: new Date('2019-06-20'), status: 'active', region: '서울 강남' },
]

const FILINGS = [
  { clientId: 'cl1',  clientName: '(주)한빛전자',    taxType: 'vat',         period: '2026-04', status: 'requested', legalDeadline: new Date('2026-04-25'), internalDeadline: new Date('2026-04-23'), assigneeId: 'u1', amount: 4200000,  memo: '전기요금 계산서 재발급 필요', commentCount: 2, attachmentCount: 1 },
  { clientId: 'cl2',  clientName: '홍길동세무사무소', taxType: 'withholding', period: '2026-03', status: 'received',  legalDeadline: new Date('2026-04-10'), internalDeadline: new Date('2026-04-08'), assigneeId: 'u2', amount: 850000,   memo: '', commentCount: 0, attachmentCount: 3, isDelayed: true },
  { clientId: 'cl3',  clientName: '(유)그린마켓',    taxType: 'income',      period: '2026-05', status: 'drafting',  legalDeadline: new Date('2026-05-31'), internalDeadline: new Date('2026-05-28'), assigneeId: 'u3', amount: null,     memo: '임대소득 별도 확인 요망', commentCount: 1, attachmentCount: 0 },
  { clientId: 'cl4',  clientName: '(주)블루오션',    taxType: 'corporate',   period: '2025-12', status: 'reviewing', legalDeadline: new Date('2026-03-31'), internalDeadline: new Date('2026-03-28'), assigneeId: 'u1', amount: 12800000, memo: '대표이사 가지급금 정리 완료', commentCount: 4, attachmentCount: 6 },
  { clientId: 'cl5',  clientName: '나홀로컨설팅',    taxType: 'vat',         period: '2026-04', status: 'submitted', legalDeadline: new Date('2026-04-25'), internalDeadline: new Date('2026-04-23'), assigneeId: 'u4', amount: 680000,   memo: '', commentCount: 0, attachmentCount: 2 },
  { clientId: 'cl6',  clientName: '(주)스마트팩토리', taxType: 'vat',        period: '2026-04', status: 'received',  legalDeadline: new Date('2026-04-24'), internalDeadline: new Date('2026-04-22'), assigneeId: 'u2', amount: 3150000,  memo: '', commentCount: 1, attachmentCount: 4 },
  { clientId: 'cl7',  clientName: '행복한빵집',      taxType: 'withholding', period: '2026-03', status: 'drafting',  legalDeadline: new Date('2026-04-10'), internalDeadline: new Date('2026-04-09'), assigneeId: 'u3', amount: 220000,   memo: '아르바이트생 원천세 별도', commentCount: 0, attachmentCount: 1, isDelayed: true },
  { clientId: 'cl8',  clientName: '(주)퓨처테크',   taxType: 'corporate',   period: '2025-12', status: 'submitted', legalDeadline: new Date('2026-03-31'), internalDeadline: new Date('2026-03-29'), assigneeId: 'u5', amount: 28400000, memo: '', commentCount: 2, attachmentCount: 8 },
  { clientId: 'cl9',  clientName: '맛있는식당',      taxType: 'income',      period: '2026-05', status: 'requested', legalDeadline: new Date('2026-04-23'), internalDeadline: new Date('2026-04-21'), assigneeId: 'u1', amount: null,     memo: '서류 미수령', commentCount: 0, attachmentCount: 0 },
  { clientId: 'cl10', clientName: '(주)클린에너지', taxType: 'vat',          period: '2026-04', status: 'reviewing', legalDeadline: new Date('2026-04-25'), internalDeadline: new Date('2026-04-24'), assigneeId: 'u4', amount: 5640000,  memo: '태양광 설치비 세액공제 검토 중', commentCount: 3, attachmentCount: 5 },
  { clientId: 'cl11', clientName: '소망디자인',      taxType: 'withholding', period: '2026-03', status: 'submitted', legalDeadline: new Date('2026-04-10'), internalDeadline: new Date('2026-04-08'), assigneeId: 'u2', amount: 145000,   memo: '', commentCount: 0, attachmentCount: 1 },
  { clientId: 'cl12', clientName: '(주)럭키물산',    taxType: 'corporate',   period: '2025-12', status: 'drafting',  legalDeadline: new Date('2026-03-31'), internalDeadline: new Date('2026-03-30'), assigneeId: 'u5', amount: 9200000,  memo: '재고자산 평가방법 변경신고 포함', commentCount: 1, attachmentCount: 3, isDelayed: true },
  { clientId: 'cl15', clientName: '(주)그린테크',    taxType: 'corporate',   period: '2025-12', status: 'submitted', legalDeadline: new Date('2026-03-31'), internalDeadline: new Date('2026-03-28'), assigneeId: 'u2', amount: 38900000, memo: '', commentCount: 0, attachmentCount: 5 },
  { clientId: 'cl14', clientName: '미래식품',         taxType: 'vat',        period: '2026-04', status: 'submitted', legalDeadline: new Date('2026-04-25'), internalDeadline: new Date('2026-04-22'), assigneeId: 'u3', amount: 7620000,  memo: '', commentCount: 1, attachmentCount: 2 },
  { clientId: 'cl1',  clientName: '(주)한빛전자',    taxType: 'vat',         period: '2026-03', status: 'submitted', legalDeadline: new Date('2026-01-25'), internalDeadline: new Date('2026-01-22'), assigneeId: 'u1', amount: 12450000, memo: '', commentCount: 0, attachmentCount: 3 },
]

const DOCUMENTS = [
  { fileName: '한빛전자_매입세금계산서_1기.pdf', fileType: 'pdf', fileSize: 245000, clientId: 'cl1', folder: '부가세', category: '세금계산서', status: 'approved', uploadedAt: new Date('2026-04-21') },
  { fileName: '한빛전자_매출세금계산서_4월.pdf', fileType: 'pdf', fileSize: 312000, clientId: 'cl1', folder: '부가세', category: '세금계산서', status: 'approved', uploadedAt: new Date('2026-04-20') },
  { fileName: '블루오션_급여대장_12월.xls',     fileType: 'xls', fileSize: 58000,  clientId: 'cl4', folder: '원천세', category: '급여대장',   status: 'approved', uploadedAt: new Date('2026-03-15') },
  { fileName: '블루오션_법인결산_2025.pdf',     fileType: 'pdf', fileSize: 890000, clientId: 'cl4', folder: '법인세', category: '계약서',    status: 'pending',  uploadedAt: new Date('2026-04-18') },
  { fileName: '그린마켓_임대계약서.pdf',        fileType: 'pdf', fileSize: 156000, clientId: 'cl3', folder: '종소세', category: '계약서',    status: 'approved', uploadedAt: new Date('2026-04-10') },
  { fileName: '퓨처테크_카드내역_12월.xls',    fileType: 'xls', fileSize: 42000,  clientId: 'cl8', folder: '법인세', category: '영수증',    status: 'approved', uploadedAt: new Date('2026-03-28') },
  { fileName: '행복한빵집_급여명세서.pdf',      fileType: 'pdf', fileSize: 98000,  clientId: 'cl7', folder: '원천세', category: '급여대장',  status: 'approved', uploadedAt: new Date('2026-04-05') },
  { fileName: '클린에너지_세액공제_확인서.pdf', fileType: 'pdf', fileSize: 124000, clientId: 'cl10', folder: '부가세', category: '기타',     status: 'pending',  uploadedAt: new Date('2026-04-19') },
  { fileName: '스마트팩토리_부가세신고서.pdf',  fileType: 'pdf', fileSize: 203000, clientId: 'cl6', folder: '부가세', category: '세금계산서', status: 'approved', uploadedAt: new Date('2026-04-22') },
  { fileName: '그린테크_법인세결산.pdf',        fileType: 'pdf', fileSize: 445000, clientId: 'cl15', folder: '법인세', category: '계약서',  status: 'approved', uploadedAt: new Date('2026-03-25') },
  { fileName: '럭키물산_재고조사서.xls',        fileType: 'xls', fileSize: 67000,  clientId: 'cl12', folder: '법인세', category: '기타',    status: 'rejected', uploadedAt: new Date('2026-04-08') },
  { fileName: '미래식품_영수증_모음.pdf',       fileType: 'pdf', fileSize: 332000, clientId: 'cl14', folder: '부가세', category: '영수증',  status: 'approved', uploadedAt: new Date('2026-04-17') },
  { fileName: '소망디자인_인건비내역.xls',      fileType: 'xls', fileSize: 31000,  clientId: 'cl11', folder: '원천세', category: '급여대장', status: 'approved', uploadedAt: new Date('2026-04-12') },
  { fileName: '맛있는식당_계약서.pdf',          fileType: 'pdf', fileSize: 178000, clientId: 'cl9',  folder: '종소세', category: '계약서',  status: 'approved', uploadedAt: new Date('2026-04-01') },
  { fileName: '나홀로컨설팅_세금계산서.pdf',    fileType: 'pdf', fileSize: 89000,  clientId: 'cl5',  folder: '부가세', category: '세금계산서', status: 'approved', uploadedAt: new Date('2026-04-15') },
  { fileName: '한빛전자_통장사본.img',          fileType: 'img', fileSize: 1240000, clientId: 'cl1', folder: '기타', category: '기타',      status: 'approved', uploadedAt: new Date('2026-04-03') },
  { fileName: '그린테크_사업자등록증.img',      fileType: 'img', fileSize: 856000, clientId: 'cl15', folder: '기타', category: '기타',      status: 'approved', uploadedAt: new Date('2026-03-10') },
  { fileName: '홍길동사무소_급여대장.xls',      fileType: 'xls', fileSize: 45000,  clientId: 'cl2',  folder: '원천세', category: '급여대장', status: 'approved', uploadedAt: new Date('2026-04-07') },
  { fileName: '블루오션_이사회의사록.hwp',      fileType: 'hwp', fileSize: 67000,  clientId: 'cl4',  folder: '법인세', category: '계약서',  status: 'approved', uploadedAt: new Date('2026-03-20') },
  { fileName: '퓨처테크_R&D비용명세.pdf',      fileType: 'pdf', fileSize: 234000, clientId: 'cl8',  folder: '법인세', category: '기타',     status: 'pending',  uploadedAt: new Date('2026-04-20') },
]

async function main() {
  console.log('🌱 Seeding database...')

  await prisma.document.deleteMany()
  await prisma.filing.deleteMany()
  await prisma.client.deleteMany()
  await prisma.user.deleteMany()

  for (const user of USERS) {
    await prisma.user.create({ data: user })
  }
  console.log(`✅ Created ${USERS.length} users`)

  for (const client of CLIENTS) {
    await prisma.client.create({ data: client })
  }
  console.log(`✅ Created ${CLIENTS.length} clients`)

  for (const filing of FILINGS) {
    await prisma.filing.create({ data: filing })
  }
  console.log(`✅ Created ${FILINGS.length} filings`)

  for (const doc of DOCUMENTS) {
    await prisma.document.create({ data: doc })
  }
  console.log(`✅ Created ${DOCUMENTS.length} documents`)

  console.log('🎉 Seeding complete!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
