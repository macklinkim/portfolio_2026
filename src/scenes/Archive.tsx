import { useState } from 'react'
import { gsap } from 'gsap'
import { archive } from '../data/content'
import { Scene } from '../motion/Scene'

const last = archive.steps.length - 1

export function Archive() {
  /** null이면 고정하지 않은 상태: 모든 단계를 같은 밝기로 보여준다 */
  const [step, setStep] = useState<number | null>(null)

  const pinned = (tl: gsap.core.Timeline) => {
    const frames = gsap.utils.toArray<HTMLElement>('.frame')
    setStep(0)
    tl.to({}, { duration: 0.35 })
    for (let i = 1; i <= last; i++) {
      const at = `step${i}`
      tl.addLabel(at).from(frames[i], { yPercent: 130, duration: 1, ease: 'power2.out' }, at)
      for (let k = 0; k < i; k++) {
        const depth = i - k
        tl.to(frames[k], { y: depth * -22, scale: 1 - depth * 0.045, duration: 1, ease: 'power2.out' }, at)
      }
      tl.to({}, { duration: 0.35 })
    }
    tl.eventCallback('onUpdate', () => {
      const time = tl.time()
      let now = 0
      for (let i = 1; i <= last; i++) if (time > tl.labels[`step${i}`] + 0.35) now = i
      setStep(now)
    })
    return () => setStep(null)
  }

  const stacked = () => {
    gsap.utils.toArray<HTMLElement>('.frame').forEach((frame) => {
      gsap.from(frame, {
        y: 56,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
      })
    })
    return () => {}
  }

  return (
    <>
      <Scene id="archive" screens={3.4} className="archive" pinned={pinned} stacked={stacked}>
        <div className="archive-head">
          <h2 id="archive-title" className="scene-title">
            {archive.title}
          </h2>
          <p className="mt-3 text-[0.9375rem] text-dust">{archive.period}</p>
          <p className="mt-5 max-w-[34ch] leading-relaxed break-keep lg:text-lg">{archive.intro}</p>
        </div>
        <ol className="archive-steps">
          {archive.steps.map(({ name, image, body }, i) => (
            <li key={name} data-state={step === null ? 'all' : i === step ? 'now' : i < step ? 'past' : 'next'}>
              <div className="archive-step">
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mt-1 max-w-[32ch] leading-relaxed break-keep text-dust">{body}</p>
              </div>
              <figure className="frame" style={{ zIndex: i }}>
                <span aria-hidden="true" className="frame-bar" />
                <img src={`/archive/${image}.webp`} alt={`${name} 화면`} width={1248} height={824} loading="lazy" />
              </figure>
            </li>
          ))}
        </ol>
      </Scene>

      <div className="px-5 pb-28 md:px-10 lg:px-14 lg:pt-20 lg:pb-40">
        <dl className="spec">
          {archive.facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[0.9375rem] text-dust">화면 속 이름과 점수는 테스트 데이터입니다.</p>
      </div>
    </>
  )
}
