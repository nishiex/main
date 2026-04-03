import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App'
import { CredentialsProvider } from './context/CredentialsContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CredentialsProvider>
      <App />
    </CredentialsProvider>
  </StrictMode>
)
