import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SocketProvider } from './providers/SocketProvider'
import { RosbridgeProvider } from './providers/RosbridgeProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SocketProvider>
      <RosbridgeProvider>
        <App />
      </RosbridgeProvider>
    </SocketProvider>
  </StrictMode>,
)
