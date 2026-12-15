import type { ReactNode } from 'react'
import Navbar from '../components/Navbar'
import Chatbot from '../components/chatbot/Chatbot'
import CustomCursor from '../components/cursor/CustomCursor'
export default function MainLayout({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`relative isolate min-h-svh main-layout${className ? ` ${className}` : ''}`}><a className="skip-link" href="#contenido">Saltar al contenido</a><Navbar /><main id="contenido">{children}</main><Chatbot /><CustomCursor /></div>
}


