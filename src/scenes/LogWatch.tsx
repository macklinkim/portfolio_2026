import { useCallback, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { FlipBoard } from '../components/FlipBoard'
import { logwatch } from '../data/content'
import { Scene } from '../motion/Scene'

type Level = 'ok' | 'warn' | 'danger'
const levelName: Record<Level, string> = { ok: '정상', warn: '주의', danger: '위험' }

/** 지어낸 예시 로그. IP는 문서용 대역(RFC 5737)만 쓴다. */
const normal: [string, Level][] = [
  ['GET /course/list 200', 'ok'],
  ['GET /main 200', 'ok'],
  ['POST /login 200', 'ok'],
  ['GET /lesson/12 200', 'ok'],
  ['GET /notice/view 200', 'ok'],
  ['GET /course/view 1.8s', 'warn'],
  ['POST /progress 200', 'ok'],
  ['GET /my/course 200', 'ok'],
]
const alerts = [
  { at: 9, log: "GET /search?q=' OR 1=1 --", title: 'SQL 인젝션 시도', from: '203.0.113.24', result: 'IP 차단' },
  { at: 16, log: 'GET /main 1초에 900회', title: 'DDoS 의심', from: '198.51.100.7', result: 'IP 차단' },
  { at: 23, log: 'POST /payment 500', title: '서버 오류 반복', from: '결제 요청', result: '담당자 알림' },
]
const FIRST = 6
const LAST = 28
const ROW = 36
const lines = Array.from({ length: 44 }, (_, i) => {
  const alert = alerts.find((a) => a.at === i)
  const [text, level] = alert ? [alert.log, 'danger' as Level] : normal[(i * 5) % normal.length]
  const seconds = 12 + i
  return { time: `14:0${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, text, level }
})

export function LogWatch() {
  const stream = useRef<HTMLDivElement>(null)
  const [passed, setPassed] = useState(lines.length)
  const finish = useCallback(() => setPassed(lines.length), [])

  /** 분류선 아래에서 올라온 줄이 선을 지나는 순간 꼬리표가 붙는다. */
  const flow = (tl: gsap.core.Timeline, duration: number) => {
    const at = { line: FIRST }
    const gate = () => stream.current!.querySelector<HTMLElement>('.log-gate')!.offsetTop
    setPassed(FIRST)
    tl.fromTo(
      '.log-list',
      { y: () => gate() - FIRST * ROW },
      { y: () => gate() - LAST * ROW, duration, ease: 'none' },
      0,
    ).to(at, { line: LAST, duration, ease: 'none', onUpdate: () => setPassed(Math.floor(at.line)) }, 0)
  }

  const pinned = (tl: gsap.core.Timeline) => {
    flow(tl, 3)
    tl.to({}, { duration: 0.4 })
    return finish
  }
  const stacked = () => {
    flow(gsap.timeline({ scrollTrigger: { trigger: stream.current, start: 'top 60%', once: true } }), 6)
    return finish
  }

  return (
    <Scene id="logwatch" screens={3} className="logwatch" pinned={pinned} stacked={stacked}>
      <div className="logwatch-text">
        <h2 id="logwatch-title" className="scene-title">
          {logwatch.title}
        </h2>
        <p className="mt-5 max-w-[42ch] leading-relaxed break-keep lg:text-lg">{logwatch.intro}</p>
      </div>

      <div ref={stream} aria-hidden="true" className="log-stream">
        <ol className="log-list">
          {lines.map(({ time, text, level }, i) => (
            <li key={i} data-level={level} data-on={i < passed}>
              <span className="text-dust">{time}</span>
              <span className="log-text">{text}</span>
              <span className="log-tag">{levelName[level]}</span>
            </li>
          ))}
        </ol>
        <span className="log-gate">
          <b>AI 분류</b>
        </span>
      </div>

      <div className="logwatch-result">
        <ul aria-label="예시 알림" className="grid gap-3">
          {alerts.map(({ at, title, from, result }) => (
            <li key={at} className="alert" data-on={at < passed}>
              <span>
                <strong className="mr-3 font-semibold">{title}</strong>
                <span className="inline-block font-mono text-[0.9375rem] text-dust">{from}</span>
              </span>
              <span className="alert-stamp" data-blocked={result === 'IP 차단'}>
                {result}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[0.9375rem] text-dust">로그와 알림은 예시입니다.</p>

        <div className="mt-5 border-t border-raised pt-5">
          <p className="text-dust">공격 IP 자동 차단 비율</p>
          <p className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-2">
            <span className="pb-1 font-mono text-xl text-dust">
              {logwatch.before}% <span aria-hidden="true">→</span>
            </span>
            <span className="flex items-end gap-2 text-2xl">
              <FlipBoard
                text={String(passed > alerts[2].at ? logwatch.after : logwatch.before)}
                length={4}
                label={String(logwatch.after)}
                className="text-[2.5rem] 2xl:text-6xl"
              />
              <span className="pb-1">%</span>
            </span>
            <span className="pb-1">시뮬레이션 기준</span>
          </p>
        </div>
      </div>
    </Scene>
  )
}
