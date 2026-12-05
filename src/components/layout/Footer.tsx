import { Link } from 'react-router-dom'

interface FooterProps {
  onDesignClick?: () => void
}

export const Footer = ({ onDesignClick }: FooterProps) => {
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-stone-200 bg-stone-900 px-6 py-16 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-12 sm:grid-cols-3">
        <div>
          <Link to="/" className="text-2xl font-bold text-white">
            Sundun
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-stone-400">
            Custom Wooden Chests
            <br />
            Handcrafted furniture made to order.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-stone-400">
            Navigation
          </h4>
          <nav className="flex flex-col gap-3">
            <button onClick={onDesignClick} className="text-left text-sm hover:text-white transition-colors">
              Design Your Chest
            </button>
            <button onClick={() => scrollToSection('story')} className="text-left text-sm hover:text-white transition-colors">
              Our Story
            </button>
            <button onClick={() => scrollToSection('faq')} className="text-left text-sm hover:text-white transition-colors">
              FAQ
            </button>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-white transition-colors">
              Instagram
            </a>
          </nav>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-stone-400">
            Contact
          </h4>
          <div className="flex flex-col gap-3 text-sm">
            <a href="mailto:hello@sundun.com" className="hover:text-white transition-colors">
              hello@sundun.com
            </a>
            <span>+XX XXX XXX XXX</span>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-6xl border-t border-stone-800 pt-8 text-center text-sm text-stone-500">
        &copy; {new Date().getFullYear()} Sundun. All rights reserved.
      </div>
    </footer>
  )
}
