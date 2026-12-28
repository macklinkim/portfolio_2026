import { FlipBoard } from '../../components/FlipBoard'
import { usePlayback } from './usePlayback'

const stages = ['수집', '상태 갱신', '기회 탐지', '위험 검사', '시뮬레이션', '실행 준비']
const STEP = 1.1

/** 이벤트 하나가 6단계를 한 바퀴 돈다. 마지막 단계에서도 거래는 나가지 않는다. */
export function EventRing() {
  const { ref, live, time, play } = usePlayback(stages.length * STEP)
  const stage = Math.min(Math.floor(time / STEP), stages.length - 1)
  const ended = time >= stages.length * STEP
  return (
    <div ref={ref}>
      <div aria-hidden="true" className="event-ring">
        {stages.map((name, i) => {
          const angle = ((i * 60 - 90) * Math.PI) / 180
          return (
            <span
              key={name}
              className="ring-stage"
              data-on={i <= stage}
              style={{ left: `${50 + Math.cos(angle) * 42}%`, top: `${50 + Math.sin(angle) * 42}%` }}
            >
              {name}
            </span>
          )
        })}
        <span className="ring-center">
          <FlipBoard text={ended ? '제출 안 함' : stages[stage]} length={6} align="start" className="flip-hangul text-2xl sm:text-3xl" />
        </span>
      </div>
      <p className="sr-only">{stages.join(', ')} 순서로 처리하고 거래는 제출하지 않습니다.</p>
      <div className="demo-foot">
        <p>이벤트 하나가 6단계를 지나는 순서입니다.</p>
        {live && (
          <button type="button" onClick={play} className="text-link shrink-0">
            다시 보기
          </button>
        )}
      </div>
    </div>
  )
}
