import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './enhancements.css'
import { AuthProvider } from './features/auth/AuthProvider'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><AuthProvider><App /></AuthProvider></React.StrictMode>,
)

