import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FocusBlockApp } from './FocusBlockApp';
import '../styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FocusBlockApp />
  </StrictMode>,
);
