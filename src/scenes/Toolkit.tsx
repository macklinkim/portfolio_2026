import { useCallback, useState } from 'react'
import { gsap } from 'gsap'
import { FlipBoard } from '../components/FlipBoard'
import { harness } from '../data/content'
import { Scene } from '../motion/Scene'

const { servers, skills } = harness
const total = (counts: number[]) => counts.reduce((sum, n) => sum + n, 0)
const serverCounts = servers.map(({ count }) => count)
const skillCounts = skills.map(({ items }) => items.length)

/** AI에서 갈라진 선로가 MCP 서버에 닿고, 그다음 스킬이 업무 순서대로 켜진다. */
export function Toolkit() {
  const [linked, setLinked] = useState<number>(servers.length)
  const [ready, setReady] = useState<number>(skills.length)
  const finish = useCallback(() => {
    setLinked(servers.length)
    setReady(skills.length)
  }, [])

  const connect = (tl: gsap.core.Timeline) => {
    const at = { n: 0 }
    setLinked(0)
    tl.from('.yard-live', { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'none' }).to(
      at,
      { n: servers.length, duration: 1.2, ease: 'none', onUpdate: () => setLinked(Math.floor(at.n)) },
      0.6,
    )
  }
  const equip = (tl: gsap.core.Timeline) => {
    const at = { n: 0 }
    setReady(0)
    tl.to(at, { n: skills.length, duration: 1.6, ease: 'none', onUpdate: () => setReady(Math.floor(at.n)) })
  }

  const pinned = (tl: gsap.core.Timeline, hold: () => void) => {
    connect(tl)
    hold()
    equip(tl)
    hold()
    return finish
  }
  const stacked = () => {
    connect(gsap.timeline({ scrollTrigger: { trigger: '.yard', start: 'top 70%', once: true } }))
    equip(gsap.timeline({ scrollTrigger: { trigger: '.skillset', start: 'top 70%', once: true } }))
    return finish
  }

  return (
    <Scene id="harness" pace={0.7} className="toolkit" pinned={pinned} stacked={stacked}>
      <h2 id="harness-title" className="scene-title">
        {harness.title}
      </h2>
      <p className="max-w-[52ch] self-end leading-relaxed break-keep lg:text-lg">{harness.intro}</p>

      <h3 className="toolkit-count">
        <FlipBoard
          text={String(total(serverCounts.slice(0, linked)))}
          length={2}
          label={String(total(serverCounts))}
          className="text-6xl xl:text-7xl"
        />
        <span>MCP 서버</span>
      </h3>
      <div className="yard">
        <p className="yard-client">
          {harness.client.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </p>
        <svg aria-hidden="true" className="yard-tracks" viewBox="0 0 100 100" preserveAspectRatio="none">
          {['yard-rail', 'yard-live'].map((layer) => (
            <g key={layer} className={layer}>
              {servers.map(({ name }, i) => {
                const y = ((i + 0.5) / servers.length) * 100
                return <path key={name} d={`M0 50 C55 50 45 ${y} 100 ${y}`} vectorEffect="non-scaling-stroke" />
              })}
            </g>
          ))}
        </svg>
        <ul className="yard-stops">
          {servers.map(({ name, count, note }, i) => (
            <li key={name} data-on={i < linked}>
              <span aria-hidden="true" className="yard-lamps">
                {Array.from({ length: count }, (_, k) => (
                  <i key={k} />
                ))}
              </span>
              <span className="font-semibold">
                {name}
                <span className="sr-only"> {count}종</span>
              </span>
              <span className="yard-note">{note}</span>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="toolkit-count">
        <FlipBoard
          text={String(total(skillCounts.slice(0, ready)))}
          length={2}
          label={String(total(skillCounts))}
          className="text-6xl xl:text-7xl"
        />
        <span>작업 지침(스킬)</span>
      </h3>
      <div>
        <ul className="skillset">
          {skills.map(({ group, items }, i) => (
            <li key={group} data-on={i < ready}>
              <p className="skillset-group">{group}</p>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-6 leading-relaxed break-keep text-dust lg:mt-5">{harness.knowledge}</p>
      </div>
    </Scene>
  )
}
