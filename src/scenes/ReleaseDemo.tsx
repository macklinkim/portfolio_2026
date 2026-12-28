import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { FlipBoard } from '../components/FlipBoard'
import { StationSign } from '../components/StationSign'
import { deploy } from '../data/content'

const phases = [
  { until: 0, text: '배포 대기' },
  { until: 3, text: '서명 검증' },
  { until: 6.5, text: '파일 반영' },
  { until: 9, text: '반영 확인' },
] as const
const DONE = '반영 완료'

/** 실제 반영 시간과 같은 9초 동안 진행되는 시연. 서버와 통신하지 않는다. */
export function ReleaseDemo() {
  const [state, setState] = useState<'idle' | 'running' | 'done'>('idle')
  const [seconds, setSeconds] = useState(0)
  const [phase, setPhase] = useState<string>(phases[0].text)
  const run = useRef<ReturnType<typeof animate>>(null)
  const elapsed = useMotionValue(0)
  const progress = useTransform(elapsed, [0, deploy.seconds], [0, 1])
  const packetX = useTransform(progress, (p) => `${p * 100}%`)

  useEffect(() => () => run.current?.stop(), [])

  const start = () => {
    if (state === 'running') return
    elapsed.set(0)
    setSeconds(0)
    setState('running')
    setPhase(phases[1].text)
    run.current = animate(elapsed, deploy.seconds, {
      duration: deploy.seconds,
      ease: 'linear',
      onUpdate: (t) => {
        setSeconds(Math.floor(t))
        setPhase((phases.find((p) => t < p.until) ?? phases[3]).text)
      },
      onComplete: () => {
        setSeconds(deploy.seconds)
        setPhase(DONE)
        setState('done')
      },
    })
  }

  const tiles = 40
  const applied = state === 'done' ? tiles : seconds < 3 ? 0 : Math.round((Math.min(seconds - 2, 4) / 4) * tiles)

  return (
    <>
      <div className="lg:w-[34%]">
        <StationSign prev={deploy.install.name} name={deploy.release.name} />
        <p className="mt-8 max-w-[30ch] leading-relaxed break-keep text-dust">{deploy.release.body}</p>
        <button
          id="deploy-button"
          type="button"
          onClick={start}
          aria-disabled={state === 'running'}
          className="deploy-button mt-9"
        >
          {state === 'idle' ? '배포' : state === 'running' ? '반영 중' : '다시 배포'}
        </button>
      </div>

      <div className="lg:w-[58%]">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <FlipBoard text={phase} length={5} align="start" className="flip-hangul text-[2.5rem] sm:text-6xl xl:text-7xl" />
          <p className="flex items-end gap-3 text-dust">
            <FlipBoard text={String(seconds)} length={1} className="text-[5rem] text-ivory md:text-[7rem]" />
            <span className="pb-2 text-xl">초</span>
          </p>
        </div>

        <div aria-hidden="true" className="demo-line mt-10">
          <motion.span className="demo-fill" style={{ scaleX: progress }} />
          <motion.span className="demo-packet" data-state={state} style={{ x: packetX }}>
            <i />
          </motion.span>
        </div>
        <div className="mt-4 flex justify-between text-[0.9375rem] text-dust">
          <span>배포 서버</span>
          <span>고객사 서버</span>
        </div>

        <div aria-hidden="true" className="demo-files mt-8">
          {Array.from({ length: tiles }, (_, i) => (
            <span key={i} data-on={i < applied} style={{ transitionDelay: `${(i % 10) * 45}ms` }} />
          ))}
        </div>
        <p className="mt-6 text-[0.9375rem] break-keep text-dust">
          실제 반영 시간과 같은 9초로 재현한 시연입니다. 단계별 시간 배분은 예시입니다.
        </p>
        <p role="status" className="sr-only">
          {state === 'idle' ? '' : phase}
        </p>
      </div>
    </>
  )
}
