import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { AppProvider } from './contexts/AppProvider';
import { setupFetchInterceptor } from './utils/fetchInterceptor.ts';
import Router from './Router.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';

setupFetchInterceptor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AppProvider>
        <Router />
      </AppProvider>
    </ErrorBoundary>
  </StrictMode>,
);
