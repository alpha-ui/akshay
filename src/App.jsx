import { HudProvider } from './context/HudContext'
import Navbar from './components/Navbar'
import HeroHUD from './components/HeroHUD'
import LoadoutProjects from './components/LoadoutProjects'
import CareerSkillTree from './components/CareerSkillTree'
import StatsInventory from './components/StatsInventory'
import CredentialsPanel from './components/CredentialsPanel'
import ContactTerminal from './components/ContactTerminal'
import Footer from './components/Footer'

export default function App() {
  return (
    <HudProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-cyan focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <HeroHUD />
        <LoadoutProjects />
        <CareerSkillTree />
        <StatsInventory />
        <CredentialsPanel />
        <ContactTerminal />
      </main>
      <Footer />
    </HudProvider>
  )
}
