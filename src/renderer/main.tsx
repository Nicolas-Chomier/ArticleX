import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { queryClient } from './lib/queryClient';
import { router } from './router';
import './styles/global.css';

// Fenêtre agrandie : cf. [data-maximized] dans styles/variables.css.
window.api.window.onMaximizedChange((maximized) => {
  document.documentElement.toggleAttribute('data-maximized', maximized);
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
