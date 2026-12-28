import { readdirSync, readFileSync } from 'node:fs'

const banned = [
  [/01\d-\d{3,4}-\d{4}/, '전화번호'],
  // 연락처로 공개하는 주소 하나만 허용한다
  [/\b(?!kopsert@naver\.com)[\w.]+@(naver|gmail)\.com/, '공개하지 않는 이메일'],
  [/TOEIC 835|토익 835/, '만료된 어학 성적'],
  [/7년 11개월|신원글로벌|관제 파일럿/, '옛 이력'],
  [/35대/, '고객사 수를 서버 수로 쓴 옛 표기'],
  [/좋소판별기/, '제외한 프로젝트'],
]
const files = readdirSync('dist', { recursive: true }).filter((f) => /\.(html|js|css|txt)$/.test(f))
const hits = files.flatMap((f) => {
  const text = readFileSync(`dist/${f}`, 'utf8')
  return banned.filter(([re]) => re.test(text)).map(([, why]) => `${f}: ${why}`)
})
if (!files.length) throw new Error('dist가 비어 있음. 먼저 npm run build')
if (hits.length) throw new Error(hits.join('\n'))
console.log(`내용 검사 통과 (${files.length}개 파일)`)
