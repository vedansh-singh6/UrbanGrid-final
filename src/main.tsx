import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { MoodProvider } from './context/MoodContext'
import { IssuesProvider } from './context/IssuesContext'
import { EraProvider } from './context/EraContext'
import './index.css'
import 'leaflet/dist/leaflet.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <IssuesProvider>
      <MoodProvider>
        <EraProvider>
          <App />
        </EraProvider>
      </MoodProvider>
    </IssuesProvider>
  </React.StrictMode>,
)
