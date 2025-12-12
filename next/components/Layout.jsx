import { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Cookies from 'js-cookie';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useAuth } from './AuthContext';

const Layout = ({ children }) => {
  const [showCookieConsent, setShowCookieConsent] = useState(false);
  const { language } = useAuth();

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: 'ease-in-out',
    });

    const consent = Cookies.get('cookieConsent');
    if (!consent) {
      setShowCookieConsent(true);
    }
  }, []);

  const handleAcceptCookies = () => {
    Cookies.set('cookieConsent', 'true', { expires: 365 });
    setShowCookieConsent(false);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-gray-900 text-white overflow-x-hidden ${language === 'ar' ? 'font-arabic' : 'font-sans'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Navbar />
      <main className="flex-grow relative z-10">
        {children}
      </main>

      {showCookieConsent && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800/95 backdrop-blur-sm text-white p-4 flex flex-col md:flex-row items-center justify-between z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] border-t border-gray-700" data-aos="fade-up">
          <p className="text-sm mb-4 md:mb-0 text-center md:text-left">
            We use cookies to ensure you get the best experience on Rainbow Ruby. 
          </p>
          <button
            onClick={handleAcceptCookies}
            className="px-6 py-2 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white font-bold rounded-full shadow-lg hover:scale-105 transition-all duration-300 transform"
          >
            Accept Cookies
          </button>
        </div>
      )}
    </div>
  );
};

export default Layout;
