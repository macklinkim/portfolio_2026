import { usePlayback } from './usePlayback'

const lanes = [
  { name: '개선 전', label: '9초대', seconds: 9 },
  { name: '개선 후', label: '2초 안팎', seconds: 2 },
]

/** 방송에 들어가서 영상이 뜨기까지 걸리는 시간을 실제 속도로 비교한다. */
export function StreamRace() {
  const { ref, live, time, play } = usePlayback(9)
  return (
    <div ref={ref}>
      <div className="grid grid-cols-2 gap-4">
        {lanes.map(({ name, label, seconds }) => (
          <div key={name}>
            <div aria-hidden="true" className="screen" data-on={time >= seconds}>
              <span className="screen-play" />
              <span className="screen-wait">
                <i style={{ transform: `scaleX(${Math.min(time / seconds, 1)})` }} />
              </span>
            </div>
            <p className="mt-3 text-dust">{name}</p>
            <p className="font-mono text-xl">{label}</p>
          </div>
        ))}
      </div>
      <div className="demo-foot">
        <p>영상이 뜨기까지의 시간을 실제 속도로 비교합니다.</p>
        {live && (
          <button type="button" onClick={play} className="text-link shrink-0">
            다시 보기
          </button>
        )}
      </div>
    </div>
  )
}
