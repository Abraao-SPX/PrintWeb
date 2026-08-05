import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { AppProvider } from './contexts/AppProvider';
import { setupFetchInterceptor } from './utils/fetchInterceptor.ts';

setupFetchInterceptor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
);
