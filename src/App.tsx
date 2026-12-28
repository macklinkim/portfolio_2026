import { MotionConfig } from 'motion/react'
import { TopBar } from './components/TopBar'
import { useMotionMode } from './motion/motionMode'
import { useSmoothScroll } from './motion/smoothScroll'
import { Hero } from './scenes/Hero'
import { Numbers } from './scenes/Numbers'
import { Deploy } from './scenes/Deploy'
import { Encrypt } from './scenes/Encrypt'
import { LogWatch } from './scenes/LogWatch'
import { Archive } from './scenes/Archive'
import { Toolkit } from './scenes/Toolkit'
import { Guard } from './scenes/Guard'
import { Projects } from './scenes/Projects'
import { Career } from './scenes/Career'
import { Skills } from './scenes/Skills'
import { Contact } from './scenes/Contact'

function App() {
  const mode = useMotionMode()
  useSmoothScroll(mode)

  return (
    <MotionConfig reducedMotion={mode === 'reduced' ? 'always' : 'never'}>
      <a href="#main" className="skip-link">
        본문으로 건너뛰기
      </a>
      <TopBar />
      <main id="main">
        <Hero />
        <Numbers />
        <Deploy />
        <Encrypt />
        <LogWatch />
        <Archive />
        <Toolkit />
        <Guard />
        <Projects />
        <Career />
        <Skills />
        <Contact />
      </main>
    </MotionConfig>
  )
}

export default App
