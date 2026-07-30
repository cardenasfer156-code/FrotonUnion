import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { ProveedorTienda } from './store/AppStore'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ProveedorTienda>
      <App />
    </ProveedorTienda>
  </React.StrictMode>,
)
