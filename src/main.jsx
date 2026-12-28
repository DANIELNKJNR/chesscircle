import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { store } from './app/store'
import AuthProvider from './features/auth/AuthProvider'
import BootGate from './components/brand/BootGate'
import ToastProvider from './components/ui/ToastProvider'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <BootGate>
            <ToastProvider>
              <App />
            </ToastProvider>
          </BootGate>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  </StrictMode>,
)
