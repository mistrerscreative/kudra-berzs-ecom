import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'

export const PublicLayout = () => {
  const scrollToBuilder = () => {
    document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header onDesignClick={scrollToBuilder} />
      <main className="flex-1 pt-[65px]">
        <Outlet />
      </main>
      <Footer onDesignClick={scrollToBuilder} />
    </div>
  )
}
