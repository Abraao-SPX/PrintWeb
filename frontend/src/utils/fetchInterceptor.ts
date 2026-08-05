const originalFetch = window.fetch;
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export const setupFetchInterceptor = () => {
  window.fetch = async (...args) => {
    const [url, config] = args;
    const requestUrl = typeof url === 'string' ? url : (url as Request).url;

    // Se a requisição for para rotas de autenticação, apenas segue normal
    if (requestUrl.includes('/login') || requestUrl.includes('/register') || requestUrl.includes('/refresh')) {
      return originalFetch(...args);
    }

    try {
      const response = await originalFetch(...args);

      if (response.status === 401) {
        const refreshToken = localStorage.getItem('printweb_refresh_token');
        
        if (!refreshToken) {
          localStorage.removeItem('printweb_token');
          localStorage.removeItem('printweb_refresh_token');
          return response;
        }

        if (isRefreshing) {
          // Já está atualizando, põe na fila
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(token => {
            // Refaz a requisição com o novo token
            const newConfig = { ...config } as RequestInit;
            if (newConfig.headers) {
              const headers = new Headers(newConfig.headers);
              headers.set('Authorization', `Bearer ${token}`);
              newConfig.headers = headers;
            }
            return originalFetch(url, newConfig);
          }).catch(err => {
            return Promise.reject(err);
          });
        }

        isRefreshing = true;

        try {
          const refreshResponse = await originalFetch('/refresh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
          });

          if (!refreshResponse.ok) {
            throw new Error('Refresh token invalid');
          }

          const data = await refreshResponse.json();
          localStorage.setItem('printweb_token', data.accessToken);
          localStorage.setItem('printweb_refresh_token', data.refreshToken);
          
          window.dispatchEvent(new CustomEvent('printweb_token_refreshed', { detail: data.accessToken }));
          
          processQueue(null, data.accessToken);

          // Refaz a requisição original
          const newConfig = { ...config } as RequestInit;
          if (newConfig.headers) {
            const headers = new Headers(newConfig.headers);
            headers.set('Authorization', `Bearer ${data.accessToken}`);
            newConfig.headers = headers;
          }
          
          return originalFetch(url, newConfig);
        } catch (refreshError) {
          processQueue(refreshError, null);
          localStorage.removeItem('printweb_token');
          localStorage.removeItem('printweb_refresh_token');
          // Emit a custom event so UI can react (e.g. show login modal)
          window.dispatchEvent(new CustomEvent('printweb_unauthorized'));
          return response; // Returns the original 401
        } finally {
          isRefreshing = false;
        }
      }

      return response;
    } catch (error) {
      return Promise.reject(error);
    }
  };
};
