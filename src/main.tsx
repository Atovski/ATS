import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Uygulama } from './arayuz/Uygulama';
import './stil.css';

const kok = document.getElementById('kok');
if (!kok) throw new Error('#kok öğesi bulunamadı');

createRoot(kok).render(
  <StrictMode>
    <Uygulama />
  </StrictMode>,
);
