import { useState, type KeyboardEvent, type PointerEvent } from 'react'

const COLS = 20
const start = [
  '....................',
  '....................',
  '....................',
  '....yyyyyyyyyyyyy...',
  '...yyyyyyyyyyyyyyy..',
  '..yyiiyiiyiiyiiyyyy.',
  '..yyiiyiiyiiyiiyyyy.',
  '..yyyyyyyyyyyyyyyyy.',
  '..ryyyyyyyyyyyyyyyr.',
  '....dd..dd...dd..dd.',
  'gggggggggggggggggggg',
].join('')
const ROWS = start.length / COLS
const paints = [
  { key: 'y', name: '노랑' },
  { key: 'g', name: '초록' },
  { key: 'r', name: '빨강' },
  { key: 'i', name: '흰색' },
  { key: '.', name: '지우개' },
]
const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }

export function PixelBoard() {
  const [cells, setCells] = useState(() => [...start])
  const [paint, setPaint] = useState('g')
  const [cursor, setCursor] = useState(COLS + 9)

  const fill = (at: number) => setCells((now) => (now[at] === paint ? now : now.map((c, i) => (i === at ? paint : c))))

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === 'pointermove' && e.buttons !== 1) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = Math.floor(((e.clientX - box.left) / box.width) * COLS)
    const y = Math.floor(((e.clientY - box.top) / box.height) * ROWS)
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return
    setCursor(y * COLS + x)
    fill(y * COLS + x)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      fill(cursor)
      return
    }
    const step = moves[e.key]
    if (!step) return
    e.preventDefault()
    const next = cursor + step
    const sameRow = Math.abs(step) > 1 || Math.floor(next / COLS) === Math.floor(cursor / COLS)
    if (sameRow && next >= 0 && next < cells.length) setCursor(next)
  }

  return (
    <div>
      <div
        role="application"
        tabIndex={0}
        aria-label={`픽셀판. 방향키로 이동하고 스페이스로 칠합니다. 현재 ${Math.floor(cursor / COLS) + 1}행 ${(cursor % COLS) + 1}열`}
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onKeyDown={onKey}
        className="pixels"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
      >
        {cells.map((c, i) => (
          <span key={i} data-paint={c} data-cursor={i === cursor} />
        ))}
      </div>
      <div className="demo-foot">
        <div role="group" aria-label="색 고르기" className="flex gap-2">
          {paints.map(({ key, name }) => (
            <button
              key={key}
              type="button"
              aria-label={name}
              aria-pressed={paint === key}
              onClick={() => setPaint(key)}
              data-paint={key}
              className="paint"
            />
          ))}
        </div>
        <button type="button" onClick={() => setCells([...start])} className="text-link shrink-0">
          처음으로
        </button>
      </div>
      <p className="mt-3 text-[0.9375rem] text-dust">직접 칠해 볼 수 있는 연습판입니다. 저장되지 않습니다.</p>
    </div>
  )
}
