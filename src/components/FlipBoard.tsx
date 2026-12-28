import { useState } from 'react'

function Flap({ char, order }: { char: string; order: number }) {
  const [pair, setPair] = useState({ now: char, before: char })
  if (pair.now !== char) setPair({ now: char, before: pair.now })
  const { now, before } = pair
  const delay = { animationDelay: `${order * 45}ms` }
  return (
    <span className="flap">
      <span className="flap-top">
        <span>{now}</span>
      </span>
      <span className="flap-bottom">
        <span>{before}</span>
      </span>
      {now !== before && (
        <span key={`${before}>${now}`}>
          <span className="flap-top flap-fall" style={delay}>
            <span>{before}</span>
          </span>
          <span
            className="flap-bottom flap-land"
            style={delay}
            onAnimationEnd={() => setPair({ now, before: now })}
          >
            <span>{now}</span>
          </span>
        </span>
      )}
    </span>
  )
}

/**
 * 플립 숫자판. 글자가 바뀔 때만 넘어간다.
 * 칸은 화면 낭독기에서 숨기므로, 의미는 label이나 주변 글로 전달한다.
 */
export function FlipBoard({
  text,
  length = text.length,
  align = 'end',
  label,
  className = '',
}: {
  text: string
  length?: number
  align?: 'start' | 'end'
  label?: string
  className?: string
}) {
  const chars = [...(align === 'end' ? text.padStart(length) : text.padEnd(length))]
  return (
    <span className={`flip-board ${className}`}>
      {label && <span className="sr-only">{label}</span>}
      <span aria-hidden="true" className="flex gap-[0.08em]">
        {chars.map((char, i) => (
          <Flap key={i} char={char === ' ' ? '\u00a0' : char} order={i} />
        ))}
      </span>
    </span>
  )
}
