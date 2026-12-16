import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/base.css';
import '@meetmates/core/src/styles/cursor.css';
import '@meetmates/core/src/styles/globe.css';
import '@meetmates/core/src/photos/photos.css';
import '@meetmates/core/src/styles/pro.css';
import './styles/pro-web.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
