import { useCallback, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FlipBoard } from '../components/FlipBoard'
import { StationLine } from '../components/StationLine'
import { guard } from '../data/content'
import { Scene } from '../motion/Scene'
import { useMotionMode } from '../motion/motionMode'

type Command = (typeof guard.commands)[number]
type State = 'idle' | 'moving' | 'checking' | 'pass' | 'stop'
const board: Record<State, string> = { idle: '대기', moving: '접수', checking: '검사 중', pass: '통과', stop: '차단' }

const [blocked, allowed] = guard.commands
const { approval, evals } = guard
/** 역을 다 지난 다음 칸은 지침 평가다 */
const ALL = approval.stops.length + 1

/** 명령을 실은 칸은 선로와 폭이 같고 명령은 오른쪽 끝에 붙어 있어, 글자 폭을 재지 않고 옮긴다. */
const OUTSIDE = { xPercent: -100, x: -80 }
const AT_END = { xPercent: 0, x: 0 }
const atGate = (track: Element) => ({ xPercent: parseFloat(getComputedStyle(track).getPropertyValue('--gate')) - 100, x: -20 })

type Mark = { at: number; command: Command; state: State; reached: number; rest?: gsap.TweenVars }

/** 명령이 검사 지점을 지나는 시연. 글자만 움직이고 아무것도 실행하지 않는다. */
export function Guard() {
  const live = useMotionMode() === 'full'
  const track = useRef<HTMLDivElement>(null)
  const carrier = useRef<HTMLDivElement>(null)
  const sending = useRef<gsap.core.Timeline>(null)
  const [command, setCommand] = useState<Command>(allowed)
  const [state, setState] = useState<State>('pass')
  /** undefined면 노선이 화면에 들어올 때 스스로 지나간다 */
  const [reached, setReached] = useState<number>()

  const send = useCallback(
    (next: Command) => {
      const result = next.pass ? 'pass' : 'stop'
      const gate = atGate(track.current!)
      sending.current?.kill()
      setCommand(next)
      if (!live) {
        setState(result)
        gsap.set(carrier.current, next.pass ? AT_END : gate)
        return
      }
      setState('moving')
      const tl = gsap.timeline()
      sending.current = tl
      tl.set(carrier.current, OUTSIDE)
        .to(carrier.current, { ...gate, duration: 0.8, ease: 'power3.out' })
        .call(() => setState('checking'))
        .call(() => setState(result), undefined, '+=0.65')
      if (next.pass) tl.to(carrier.current, { ...AT_END, duration: 0.8, ease: 'power2.inOut' }, '+=0.25')
    },
    [live],
  )

  const finish = useCallback(() => {
    sending.current?.kill()
    gsap.set(carrier.current, { clearProps: 'transform' })
    setCommand(allowed)
    setState('pass')
    setReached(undefined)
  }, [])

  const pinned = (tl: gsap.core.Timeline, hold: () => void) => {
    const gate = atGate(track.current!)
    const marks: Mark[] = []
    const mark = (step: Omit<Mark, 'at'>) => marks.push({ at: tl.duration(), ...step })

    const run = (next: Command) => {
      mark({ command: next, state: 'moving', reached: 0 })
      tl.set(carrier.current, OUTSIDE).to(carrier.current, { ...gate, duration: 1, ease: 'power2.out' })
      mark({ command: next, state: 'checking', reached: 0, rest: gate })
      tl.to({}, { duration: 0.4 })
      mark({ command: next, state: next.pass ? 'pass' : 'stop', reached: 0, rest: gate })
      tl.to({}, { duration: 0.3 })
      if (!next.pass) return
      tl.to(carrier.current, { ...AT_END, duration: 0.8, ease: 'power2.inOut' })
      mark({ command: next, state: 'pass', reached: 0, rest: AT_END })
    }
    run(blocked)
    hold()
    run(allowed)
    hold()
    for (let i = 1; i <= ALL; i++) {
      mark({ command: allowed, state: 'pass', reached: i, rest: AT_END })
      tl.to({}, { duration: 0.3 })
    }
    hold()

    let now: Mark | undefined
    const show = () => {
      const next = marks.findLast(({ at }) => at <= tl.time() + 0.001)!
      if (next === now) return
      now = next
      // 직접 보내 본 명령이 있으면 스크롤 위치의 장면으로 되돌린다
      sending.current?.kill()
      if (next.rest) gsap.set(carrier.current, next.rest)
      setCommand(next.command)
      setState(next.state)
      setReached(next.reached)
    }
    gsap.set(carrier.current, OUTSIDE)
    show()
    tl.eventCallback('onUpdate', show)
    return finish
  }

  // 화면에 들어오면 위험한 명령 하나를 먼저 보내 보여준다
  const stacked = () => {
    gsap.set(carrier.current, OUTSIDE)
    setState('idle')
    ScrollTrigger.create({ trigger: track.current, start: 'bottom 85%', once: true, onEnter: () => send(blocked) })
    return finish
  }

  const decided = state === 'pass' || state === 'stop'

  return (
    <Scene id="guard" pace={0.62} className="guard" pinned={pinned} stacked={stacked}>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
        <h2 id="guard-title" className="scene-title">
          {guard.title}
        </h2>
        <p className="max-w-[46ch] leading-relaxed break-keep lg:text-lg">{guard.intro}</p>
      </div>

      <div className="crossing">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p id="guard-pick" className="text-dust">
              예시 명령을 골라 보내기
            </p>
            <div role="group" aria-labelledby="guard-pick" className="mt-4 flex flex-wrap gap-3">
              {guard.commands.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => send(item)}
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
          <span className="crossing-gate">
            <span className="crossing-lamp" />
            <span className="crossing-arm" />
          </span>
          <div ref={carrier} className="crossing-carrier">
            <span className="crossing-chip">{command.text}</span>
          </div>
        </div>
        <div className="crossing-legend">
          <span aria-hidden="true">AI 명령</span>
          <p role="status">
            {decided && (
              <>
                <strong className="font-semibold">{board[state]}</strong>. {command.reason}.
              </>
            )}
          </p>
          <span aria-hidden="true">실행</span>
        </div>
      </div>

      <div className="guard-checks">
        <div>
          <h3 className="text-xl font-semibold">{approval.name}</h3>
          <div className="mt-5">
            <StationLine stops={approval.stops} reached={reached} />
          </div>
          <p className="mt-4 max-w-[60ch] leading-relaxed break-keep text-dust">{approval.body}</p>
        </div>
        <div className="guard-evals">
          <FlipBoard
            text={reached === undefined || reached === ALL ? String(evals.count) : '0'}
            length={2}
            label={String(evals.count)}
            className="text-6xl xl:text-7xl"
          />
          <div>
            <h3 className="text-xl font-semibold">{evals.name}</h3>
            <p className="mt-2 leading-relaxed break-keep text-dust">{evals.body}</p>
          </div>
        </div>
      </div>
    </Scene>
  )
}
