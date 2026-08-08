/* ===================================================
   Entry Point — AI Log Hunter
   =================================================== */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/* Import global styles in the correct order */
import './css/variables.css';
import './css/animations.css';
import './css/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
