import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

if (!sessionStorage.getItem('authToken') && localStorage.getItem('authToken')) {
  ['authToken', 'student', 'userName', 'userId', 'role', 'documentUploaded'].forEach((key) => {
    const value = localStorage.getItem(key);
    if (value !== null) sessionStorage.setItem(key, value);
  });
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
