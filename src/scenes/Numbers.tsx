import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { FlipBoard } from '../components/FlipBoard'
import { numbers } from '../data/content'
import { useMotionMode } from '../motion/motionMode'

type Row = (typeof numbers)[number]

export function Numbers() {
  const board = useRef<HTMLDListElement>(null)
  const seen = useInView(board, { once: true, amount: 0.35 })

  return (
    <section id="numbers" aria-labelledby="numbers-title" className="px-5 py-28 md:px-10 lg:px-14 lg:py-40">
      <h2 id="numbers-title" className="scene-title">
        한눈에 보기
      </h2>
      <dl ref={board} className="departures mt-12 lg:mt-16">
        {numbers.map((row, i) => (
          <NumberRow key={row.label} row={row} order={i} seen={seen} />
        ))}
      </dl>
    </section>
  )
}

function NumberRow({ row, order, seen }: { row: Row; order: number; seen: boolean }) {
  const live = useMotionMode() === 'full'
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!live || !seen) return
    const run = animate(0, row.value, {
      duration: 1,
      delay: order * 0.18,
      ease: 'easeOut',
      onUpdate: (n) => setCount(Math.round(n)),
    })
    return () => run.stop()
  }, [live, seen, order, row.value])

  return (
    <div className="departure">
      <dt>{row.label}</dt>
      <dd className="flex items-end gap-3">
        <FlipBoard
          text={live ? String(count ?? '') : String(row.value)}
          length={3}
          label={String(row.value)}
          className="text-[2.75rem] md:text-7xl"
        />
        <span className="w-[3.2em] pb-1 text-lg text-dust md:pb-3 md:text-2xl">{row.unit}</span>
      </dd>
      <dd className="departure-note">{row.note}</dd>
    </div>
  )
}
