import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { FlipBoard } from '../components/FlipBoard'
import { StationLine } from '../components/StationLine'
import { harness } from '../data/content'
import { useMotionMode } from '../motion/motionMode'

type Command = (typeof harness.commands)[number]
type State = 'idle' | 'moving' | 'checking' | 'pass' | 'stop'
const board: Record<State, string> = { idle: '대기', moving: '접수', checking: '검사 중', pass: '통과', stop: '차단' }

/** 명령이 검사 지점을 지나는 시연. 글자만 움직이고 아무것도 실행하지 않는다. */
export function Harness() {
  const live = useMotionMode() === 'full'
  const track = useRef<HTMLDivElement>(null)
  const gate = useRef<HTMLSpanElement>(null)
  const chip = useRef<HTMLSpanElement>(null)
  const turn = useRef(0)
  const picked = useRef(false)
  const seen = useInView(track, { once: true, amount: 1 })
  const [command, setCommand] = useState<Command>(harness.commands[0])
  const [state, setState] = useState<State>('idle')

  const send = useCallback(
    async (next: Command) => {
      const mine = ++turn.current
      const stale = () => mine !== turn.current
      setCommand(next)
      setState(live ? 'moving' : next.pass ? 'pass' : 'stop')
      // 새 글자로 폭이 바뀐 뒤에 잰다
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      if (stale()) return
      const width = chip.current!.offsetWidth
      const atGate = Math.max(gate.current!.offsetLeft - width - 20, 0)
      const atEnd = track.current!.offsetWidth - width
      if (!live) {
        animate(chip.current!, { x: next.pass ? atEnd : atGate }, { duration: 0 })
        return
      }
      await animate(chip.current!, { x: [0, atGate] }, { duration: 0.8, ease: [0.22, 1, 0.36, 1] })
      if (stale()) return
      setState('checking')
      await new Promise((done) => setTimeout(done, 650))
      if (stale()) return
      setState(next.pass ? 'pass' : 'stop')
      if (next.pass) await animate(chip.current!, { x: atEnd }, { delay: 0.25, duration: 0.8, ease: [0.65, 0, 0.35, 1] })
    },
    [live],
  )

  // 화면에 들어오면 위험한 명령 하나를 먼저 보내 보여준다
  useEffect(() => {
    if (!seen || picked.current) return
    const first = setTimeout(() => send(harness.commands[0]), 0)
    return () => clearTimeout(first)
  }, [seen, send])
  useEffect(
    () => () => {
      turn.current++
    },
    [],
  )

  const decided = state === 'pass' || state === 'stop'

  return (
    <section id="harness" aria-labelledby="harness-title" className="px-5 py-28 md:px-10 lg:px-14 lg:py-40">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
        <h2 id="harness-title" className="scene-title">
          {harness.title}
        </h2>
        <p className="max-w-[46ch] leading-relaxed break-keep lg:text-lg">{harness.intro}</p>
      </div>

      <div className="crossing mt-14 lg:mt-20">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p id="harness-pick" className="text-dust">
              예시 명령을 골라 보내기
            </p>
            <div role="group" aria-labelledby="harness-pick" className="mt-4 flex flex-wrap gap-3">
              {harness.commands.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => {
                    picked.current = true
                    send(item)
                  }}
                  aria-pressed={state !== 'idle' && command === item}
                  className="command"
                >
                  {item.text}
                </button>
              ))}
            </div>
          </div>
          <FlipBoard text={board[state]} length={4} align="start" className="flip-hangul text-5xl lg:text-6xl" />
        </div>

        <div ref={track} aria-hidden="true" className="crossing-track" data-state={state}>
          <span ref={gate} className="crossing-gate">
            <span className="crossing-lamp" />
            <span className="crossing-arm" />
          </span>
          <span ref={chip} className="crossing-chip">
            {command.text}
          </span>
        </div>
        <div aria-hidden="true" className="mt-3 flex justify-between text-[0.9375rem] text-dust">
          <span>AI 명령</span>
          <span>실행</span>
        </div>
        <p role="status" className="mt-6 min-h-7 text-lg break-keep">
          {decided && (
            <>
              <strong className="font-semibold">{board[state]}</strong>. {command.reason}.
            </>
          )}
        </p>
      </div>

      <div className="mt-16 grid gap-8 lg:mt-20 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-16">
        <p className="max-w-[34ch] leading-relaxed break-keep text-dust">{harness.flowBody}</p>
        <StationLine stops={harness.flow} />
      </div>
    </section>
  )
}
