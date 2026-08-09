import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { AppProvider } from './contexts/AppProvider';
import { setupFetchInterceptor } from './utils/fetchInterceptor.ts';
import Router from './Router.tsx';

setupFetchInterceptor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <Router />
    </AppProvider>
  </StrictMode>,
);
