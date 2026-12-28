import { usePlayback } from './usePlayback'

/** 지어낸 예시. out은 걸러진 단계, 0이면 끝까지 통과. */
const sectors = [
  { name: '기술', score: 78, out: 0 },
  { name: '금융', score: 64, out: 0 },
  { name: '헬스케어', score: 52, out: 1 },
  { name: '에너지', score: 71, out: 0 },
  { name: '산업재', score: 47, out: 2 },
  { name: '소재', score: 24, out: 3 },
  { name: '유틸리티', score: 35, out: 1 },
  { name: '부동산', score: 18, out: 3 },
  { name: '필수소비재', score: 41, out: 2 },
  { name: '임의소비재', score: 55, out: 0 },
  { name: '통신', score: 39, out: 2 },
]
const stages = ['거시 환경', '상대 강도', 'AI 검증']

export function SignalFilter() {
  const { ref, live, time, play } = usePlayback(4.5)
  const stage = Math.min(Math.floor(time / 1.4), 3)
  return (
    <div ref={ref}>
      <ol className="flex gap-6 text-[0.9375rem]">
        {stages.map((name, i) => (
          <li key={name} className="filter-stage" data-on={stage > i}>
            {name}
          </li>
        ))}
      </ol>
      <ul className="mt-5 grid gap-1.5" aria-label="업종별 예시 신호">
        {sectors.map(({ name, score, out }) => {
          const dropped = out > 0 && stage >= out
          return (
            <li key={name} className="sector" data-out={dropped} data-pass={stage === 3 && !dropped}>
              <span>{name}</span>
              <span aria-hidden="true" className="sector-bar">
                <i style={{ transform: `scaleX(${score / 100})` }} />
              </span>
              <span className="text-right">
                {dropped ? (out === 3 ? `${score}% 폐기` : `${out}단계 제외`) : stage === 3 ? '통과' : ''}
              </span>
            </li>
          )
        })}
      </ul>
      <div className="demo-foot">
        <p>업종별 점수와 통과 결과는 예시입니다.</p>
        {live && (
          <button type="button" onClick={play} className="text-link shrink-0">
            다시 보기
          </button>
        )}
      </div>
    </div>
  )
}
