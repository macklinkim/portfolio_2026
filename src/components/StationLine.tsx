import { useRef, type CSSProperties } from 'react'
import { useInView } from 'motion/react'

/** 단계를 역처럼 잇는 가로 노선. 화면에 들어오면 신호가 끝까지 지나간다. */
export function StationLine({ stops }: { stops: readonly string[] }) {
  const line = useRef<HTMLOListElement>(null)
  const seen = useInView(line, { once: true, amount: 0.8 })
  return (
    <ol ref={line} className="station-line" data-on={seen} style={{ '--count': stops.length } as CSSProperties}>
      {stops.map((name, i) => (
        <li key={name} style={{ transitionDelay: `${i * 0.35}s` }}>
          {name}
        </li>
      ))}
    </ol>
  )
}
