import { useEffect } from 'react'
import ChatWidget from './components/ChatWidget.jsx'
import './App.css'

export default function App() {
  const isEmbed = new URLSearchParams(window.location.search).get('embed') === '1'

  useEffect(() => {
    if (isEmbed) {
      document.documentElement.classList.add('sv-embed')
      document.body.classList.add('sv-embed')
    }
    return () => {
      document.documentElement.classList.remove('sv-embed')
      document.body.classList.remove('sv-embed')
    }
  }, [isEmbed])

  return (
    <div className={`app${isEmbed ? ' app--embed' : ''}`}>
      {/* Widget de chat flutuante (ou modo incorporado ?embed=1 no portal FAMED) */}
      <ChatWidget isEmbed={isEmbed} />
    </div>
  )
}
