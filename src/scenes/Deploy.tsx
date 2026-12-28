import { useCallback, useRef, useState, type RefObject } from 'react'
import { gsap } from 'gsap'
import { FileGrid, type FileGridHandle } from '../components/FileGrid'
import { FlipBoard } from '../components/FlipBoard'
import { StationSign } from '../components/StationSign'
import { deploy } from '../data/content'
import { Scene } from '../motion/Scene'
import { jumpToSceneEnd } from '../motion/smoothScroll'
import { ReleaseDemo } from './ReleaseDemo'

const format = (n: number) => n.toLocaleString('ko-KR')

export function Deploy() {
  const files = useRef<FileGridHandle>(null)
  const [checked, setChecked] = useState<number>(deploy.files)
  const [installed, setInstalled] = useState<number>(deploy.installed)

  const showFiles = useCallback((progress: number) => {
    files.current?.draw(progress)
    setChecked(Math.round(progress * deploy.files))
  }, [])
  const showInstalled = useCallback((n: number) => setInstalled(Math.round(n)), [])

  const pinned = (tl: gsap.core.Timeline) => {
    const file = { progress: 0 }
    const agent = { count: 0 }
    showFiles(0)
    showInstalled(0)
    const ride = { duration: 1, ease: 'power2.inOut' }
    tl.set('.rail-fill', { scaleX: 1 / 6 })
      .set('.rail-packet', { xPercent: 100 / 6 })
      .to(file, { progress: 1, duration: 1.4, ease: 'none', onUpdate: () => showFiles(file.progress) })
      .to('.deploy-track', { xPercent: -100 / 3, ...ride }, 'toInstall')
      .to('.rail-fill', { scaleX: 3 / 6, ...ride }, 'toInstall')
      .to('.rail-packet', { xPercent: 300 / 6, ...ride }, 'toInstall')
      .to(agent, {
        count: deploy.installed,
        duration: 1.2,
        ease: 'none',
        onUpdate: () => showInstalled(agent.count),
      })
      .to('.deploy-track', { xPercent: -200 / 3, ...ride }, 'toRelease')
      .to('.rail-fill', { scaleX: 5 / 6, ...ride }, 'toRelease')
      .to('.rail-packet', { xPercent: 500 / 6, ...ride }, 'toRelease')
      .to({}, { duration: 0.35 })
    return finish
  }

  const stacked = () => {
    const file = { progress: 0 }
    const agent = { count: 0 }
    showFiles(0)
    showInstalled(0)
    gsap.to(file, {
      progress: 1,
      duration: 1.8,
      ease: 'none',
      onUpdate: () => showFiles(file.progress),
      scrollTrigger: { trigger: '.panel-check', start: 'top 55%', once: true },
    })
    gsap.to(agent, {
      count: deploy.installed,
      duration: 1.5,
      ease: 'none',
      onUpdate: () => showInstalled(agent.count),
      scrollTrigger: { trigger: '.panel-install', start: 'top 55%', once: true },
    })
    return finish
  }

  const finish = () => {
    showFiles(1)
    showInstalled(deploy.installed)
  }

  return (
    <Scene id="deploy" screens={3.6} className="deploy" pinned={pinned} stacked={stacked}>
      <div className="deploy-track">
        <Rail />

        <div className="panel panel-check">
          <div className="lg:w-[34%]">
            <h2 id="deploy-title" className="scene-title">
              {deploy.title}
            </h2>
            <p className="mt-3 font-mono text-[0.9375rem] text-dust">{deploy.period}</p>
            <p className="mt-6 max-w-[26ch] text-lg leading-relaxed break-keep">{deploy.intro}</p>
          </div>
          <div className="lg:w-[60%]">
            <div className="flex flex-wrap items-end justify-between gap-6 xl:flex-nowrap">
              <StationSign prev="커밋" name={deploy.check.name} next={deploy.install.name} />
              <p className="flex items-baseline gap-2 text-dust">
                <FlipBoard
                  text={format(checked)}
                  length={5}
                  label={format(deploy.files)}
                  className="text-3xl text-ivory md:text-5xl"
                />
                개
              </p>
            </div>
            <FileGrid ref={files as RefObject<FileGridHandle>} count={deploy.files} />
            <p className="mt-5 max-w-[46ch] leading-relaxed break-keep text-dust">{deploy.check.body}</p>
          </div>
        </div>

        <div className="panel panel-install">
          <div className="lg:w-[34%]">
            <StationSign prev={deploy.check.name} name={deploy.install.name} next={deploy.release.name} />
            <p className="mt-10 flex items-end gap-4">
              <FlipBoard
                text={String(installed)}
                length={2}
                label={`${deploy.customers}곳 중 ${deploy.installed}곳`}
                className="text-[5.5rem] text-ivory md:text-[8.5rem]"
              />
              <span aria-hidden="true" className="pb-3 text-xl text-dust">
                / {deploy.customers}곳
              </span>
            </p>
            <p className="mt-6 max-w-[30ch] leading-relaxed break-keep text-dust">{deploy.install.body}</p>
          </div>
          <div aria-hidden="true" className="tile-wall lg:w-[60%]">
            {Array.from({ length: deploy.customers }, (_, i) => (
              <span key={i} className="tile" data-on={i < installed}>
                <span className="tile-face tile-back" />
                <span className="tile-face tile-front">
                  <i />
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="panel panel-release" onFocus={() => jumpToSceneEnd('deploy')}>
          <ReleaseDemo />
        </div>
      </div>
    </Scene>
  )
}

function Rail() {
  return (
    <div aria-hidden="true" className="rail">
      <span className="rail-fill" />
      {[1, 3, 5].map((n) => (
        <span key={n} className="rail-stop" style={{ left: `${(n / 6) * 100}%` }} />
      ))}
      <span className="rail-packet">
        <i />
      </span>
    </div>
  )
}
