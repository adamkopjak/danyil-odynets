import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'

// index.html is English, de/index.html is German. The page language decides the copy.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App lang={document.documentElement.lang} />
  </StrictMode>,
)
