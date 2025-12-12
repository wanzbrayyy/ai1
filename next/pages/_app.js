import Layout from '../components/Layout';
import '../styles/globals.css';
import Head from 'next/head';
import { AuthProvider } from '../components/AuthContext';
import '../lib/i18n'; // Import konfigurasi i18n
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';

function MyApp({ Component, pageProps }) {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <AuthProvider>
      <Layout>
        <Head>
          <title>Rainbow Ruby - ollama</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
        </Head>
        <Component {...pageProps} />
      </Layout>
    </AuthProvider>
  );
}

export default MyApp;
