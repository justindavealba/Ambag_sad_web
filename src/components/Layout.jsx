import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'

export default function Layout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
      <footer className="max-w-5xl mx-auto px-6 py-10 text-center text-xs text-muted">
        Ambag · fair contribution tracking for group projects
      </footer>
    </div>
  )
}
