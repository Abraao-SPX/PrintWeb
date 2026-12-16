import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/;

/**
 * Injects Google Tag (gtag.js) with LGPD Consent Mode only when a valid
 * VITE_GA_MEASUREMENT_ID is configured, avoiding external requests in local dev and forks.
 */
function googleAnalyticsPlugin(gaMeasurementId: string) {
  const gaId = gaMeasurementId.trim();
  const isValidGaId = GA_MEASUREMENT_ID_PATTERN.test(gaId);

  const gaSnippet = isValidGaId
    ? `<!-- Google tag (gtag.js) com Consent Mode LGPD -->
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}

      // Verifica consentimento analítico e de marketing previamente salvos no localStorage
      var hasAnalyticsConsent = false;
      var hasMarketingConsent = false;
      try {
        var rawConsent = localStorage.getItem('printweb_cookie_consent');
        if (rawConsent) {
          var parsedConsent = JSON.parse(rawConsent);
          if (parsedConsent && parsedConsent.analytics) {
            hasAnalyticsConsent = true;
          }
          if (parsedConsent && parsedConsent.marketing) {
            hasMarketingConsent = true;
          }
        }
      } catch (e) {}

      // Configuração de Consent Mode v2 padrão conforme a LGPD
      gtag('consent', 'default', {
        'analytics_storage': hasAnalyticsConsent ? 'granted' : 'denied',
        'ad_storage': hasMarketingConsent ? 'granted' : 'denied',
        'ad_user_data': hasMarketingConsent ? 'granted' : 'denied',
        'ad_personalization': hasMarketingConsent ? 'granted' : 'denied',
        'wait_for_update': 500
      });

      gtag('js', new Date());
      gtag('config', '${gaId}');

      // Atualiza o consentimento dinamicamente ao salvar preferências no modal
      window.addEventListener('printweb_cookie_consent_updated', function(e) {
        if (e && e.detail) {
          var analyticsState = e.detail.analytics ? 'granted' : 'denied';
          var marketingState = e.detail.marketing ? 'granted' : 'denied';
          gtag('consent', 'update', {
            'analytics_storage': analyticsState,
            'ad_storage': marketingState,
            'ad_user_data': marketingState,
            'ad_personalization': marketingState
          });
        }
      });
    </script>
    <script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`
    : '';

  return {
    name: 'printweb-google-analytics',
    transformIndexHtml(html: string) {
      return html.replace('<!-- PRINTWEB_GA_SCRIPT -->', gaSnippet);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, configDirectory, '');
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:8080';

  return {
    plugins: [react(), googleAnalyticsPlugin(env.VITE_GA_MEASUREMENT_ID || '')],
    resolve: {
      alias: {
        '@': path.resolve(configDirectory, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/login': apiTarget,
        '/register': apiTarget,
        '/refresh': apiTarget,
        '/me': apiTarget,
        '/request-verification': apiTarget,
        '/verify-email': apiTarget,
        '/forgot-password': apiTarget,
        '/reset-password': apiTarget,
        '/protected': apiTarget,
        '/logout': apiTarget,
        '/pdfs': apiTarget,
        '/api': apiTarget,
        '/ws': {
          target: apiTarget,
          ws: true,
        },
      },
    },
    test: {
      environment: 'jsdom',
    },
  };
});
