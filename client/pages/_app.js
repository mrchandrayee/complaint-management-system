import { useState, useEffect } from 'react';
import { StyledEngineProvider } from '@mui/material/styles';
import { AuthProvider } from '../contexts/AuthContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import '../styles/globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';


function MyApp({ Component, pageProps }) {
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <StyledEngineProvider injectFirst>
      <AuthProvider>
        <NotificationProvider>
          <Header />
          <div className="min-h-screen flex flex-col justify-between">
            <main className="flex-1">
              <Component {...pageProps} />
            </main>
            <Footer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </StyledEngineProvider>
  );
}

export default MyApp;
