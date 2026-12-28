import { useRef, type CSSProperties } from 'react'
import { useInView } from 'motion/react'

/**
 * 단계를 역처럼 잇는 가로 노선. 화면에 들어오면 신호가 끝까지 지나간다.
 * reached를 주면 스스로 움직이지 않고 그 수만큼만 역을 켠다.
 */
export function StationLine({ stops, reached }: { stops: readonly string[]; reached?: number }) {
  const line = useRef<HTMLOListElement>(null)
  const seen = useInView(line, { once: true, amount: 0.8 })
  const driven = reached !== undefined
  const on = driven ? Math.min(reached, stops.length) : seen ? stops.length : 0
  return (
    <ol
      ref={line}
      className="station-line"
      data-driven={driven}
      style={{ '--count': stops.length, '--line': Math.max(on - 1, 0) / (stops.length - 1) } as CSSProperties}
    >
      {stops.map((name, i) => (
        <li key={name} data-on={i < on} style={{ transitionDelay: driven ? undefined : `${i * 0.35}s` }}>
          {name}
        </li>
      ))}
    </ol>
  )
}
