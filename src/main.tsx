import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthContext.tsx'
import { I18nProvider } from './i18n/I18nContext.tsx'
import { ThemeProvider } from './theme/ThemeContext.tsx'
import { seedIfEmpty } from './db/seed.ts'
import { startPwaAutoUpdate } from './lib/pwaUpdate.ts'

// Seed reference data (wards) on first run so the app works fully offline.
void seedIfEmpty()

// Load new versions automatically (see src/lib/pwaUpdate.ts).
startPwaAutoUpdate()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
