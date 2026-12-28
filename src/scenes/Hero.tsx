import { Component, lazy, Suspense, useState, useSyncExternalStore, type ReactNode } from 'react'
import { FlipBoard } from '../components/FlipBoard'
import { fleet, profile } from '../data/content'
import { setMotionMode, useMotionMode } from '../motion/motionMode'
import { scrollToSceneEnd } from '../motion/smoothScroll'

const HeroBoard = lazy(() => import('./HeroBoard'))

const wide = window.matchMedia('(min-width: 1024px)')
const useWide = () =>
  useSyncExternalStore(
    (notify) => {
      wide.addEventListener('change', notify)
      return () => wide.removeEventListener('change', notify)
    },
    () => wide.matches,
  )

/** WebGL을 쓸 수 없으면 정지 그림으로 대신한다. */
class Fallback extends Component<{ to: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.to : this.props.children
  }
}

function goToDemo() {
  const button = document.getElementById('deploy-button')!
  scrollToSceneEnd('deploy', button, () => button.focus({ preventScroll: true }))
}

export function Hero() {
  const mode = useMotionMode()
  const isWide = useWide()
  const live = isWide && mode === 'full'
  const [lit, setLit] = useState(0)
  const [failed, setFailed] = useState(false)
  const count = live && !failed ? lit : fleet.webServers

  const poster = (
    <picture>
      <source media="(min-width: 1024px)" srcSet="/hero-board.webp" />
      <img src="/hero-board-tall.webp" alt="" className="h-[62%] w-full object-cover lg:h-full" />
    </picture>
  )

  return (
    <section id="top" aria-labelledby="top-title" className="relative h-svh min-h-[600px] overflow-clip">
      <div aria-hidden="true" className="hero-board absolute inset-0">
        {live ? (
          <Fallback to={poster}>
            <Suspense fallback={null}>
              <HeroBoard onLit={setLit} onFail={() => setFailed(true)} />
            </Suspense>
          </Fallback>
        ) : (
          poster
        )}
      </div>

      <div className="relative flex h-full flex-col justify-end px-5 pb-10 md:px-10 lg:justify-center lg:px-14 lg:pb-0">
        <h1 id="top-title" className="text-[clamp(4.5rem,11.5vw,10.5rem)] leading-none font-semibold tracking-[-0.05em]">
          {profile.name}
        </h1>
        <p className="mt-6 text-xl leading-normal break-keep md:text-[1.625rem]">
          {profile.intro.map((line) => (
            <span key={line} className="block">
              {line}{' '}
            </span>
          ))}
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button type="button" onClick={goToDemo} className="btn btn-signal">
            배포 눌러보기
          </button>
          <a href={profile.github} target="_blank" rel="noreferrer" className="btn btn-quiet">
            GitHub
          </a>
        </div>
        {mode === 'reduced' && (
          <p className="mt-6 text-[0.9375rem] text-dust">
            움직임이 꺼져 있습니다.{' '}
            <button type="button" onClick={() => setMotionMode('full')} className="text-link">
              움직임 켜기
            </button>
          </p>
        )}
      </div>

      <p className="absolute bottom-8 left-14 hidden items-center gap-3 text-[0.9375rem] text-dust lg:flex">
        웹 서버
        <FlipBoard text={String(count)} length={2} label={`${fleet.webServers}대`} className="text-2xl text-ivory" />
        <span aria-hidden="true">대 가동</span>
      </p>
    </section>
  )
}
