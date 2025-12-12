import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { FaRobot, FaBars, FaTimes, FaSignInAlt, FaSignOutAlt, FaBook, FaUserCircle, FaTachometerAlt, FaGlobe, FaShieldAlt, FaChevronDown, FaSkull } from 'react-icons/fa';
import { PulseLoader } from 'react-spinners';
import { useTranslation } from 'react-i18next';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user, logout, loading } = useAuth();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const langMenuRef = useRef(null);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'ko', name: '한국어', flag: '🇰🇷' }
  ];

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    setIsLangOpen(false);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setIsLangOpen(false);
  }, [router.asPath]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinkClass = "block md:inline-block text-gray-300 hover:text-white transition-colors duration-300 py-2 md:py-0 font-medium relative group cursor-pointer flex items-center";
  const activeLinkClass = "text-white font-bold";

  return (
    <nav className="bg-gray-900/90 backdrop-blur-md shadow-lg border-b border-gray-800 sticky top-0 z-50 transition-all duration-300">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center text-2xl font-bold group">
          <div className="bg-gray-800 p-2 rounded-lg mr-2 group-hover:bg-gray-700 transition-colors duration-300">
            <FaRobot className="text-purple-400 animate-pulse text-xl" />
          </div>
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 text-transparent bg-clip-text">
            Rainbow Ruby
          </span>
        </Link>

        <div className="md:hidden">
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="text-gray-300 hover:text-white focus:outline-none p-2 rounded-md hover:bg-gray-800 transition-colors"
          >
            {isOpen ? <FaTimes className="h-6 w-6" /> : <FaBars className="h-6 w-6" />}
          </button>
        </div>

        <div className={`
          absolute top-full left-0 w-full md:static md:w-auto md:flex items-center space-y-4 md:space-y-0 md:space-x-8 
          bg-gray-900 md:bg-transparent p-6 md:p-0 
          transform transition-all duration-300 ease-in-out origin-top z-40
          ${isOpen ? 'scale-y-100 opacity-100 visible shadow-xl' : 'scale-y-0 opacity-0 invisible md:scale-y-100 md:opacity-100 md:visible md:shadow-none'}
        `}>
          
          <div className="relative" ref={langMenuRef}>
            <button 
              onClick={() => setIsLangOpen(!isLangOpen)} 
              className="flex items-center space-x-2 text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors w-full md:w-auto justify-between md:justify-start"
            >
              <div className="flex items-center">
                <FaGlobe className="mr-2" />
                <span className="uppercase">{mounted ? i18n.language : 'en'}</span>
              </div>
              <FaChevronDown className={`text-xs transition-transform duration-200 ${isLangOpen ? 'transform rotate-180' : ''}`} />
            </button>
            
            {isLangOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 overflow-hidden z-50 animate-fade-in-down">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`w-full text-left px-4 py-3 flex items-center hover:bg-gray-700 transition-colors ${mounted && i18n.language === lang.code ? 'bg-gray-700/50 text-purple-400 font-bold' : 'text-gray-300'}`}
                  >
                    <span className="mr-3 text-lg">{lang.flag}</span>
                    {lang.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
             <PulseLoader color="#A855F7" size={8} />
          ) : user ? (
            <>
              {user.isAdmin && (
                <Link href="/admin/dashboard" className={`${navLinkClass} text-red-400 hover:text-red-300`}>
                  <FaShieldAlt className="mr-2" /> {mounted ? t('nav.admin') : 'Admin'}
                </Link>
              )}

              {(user.role === 'demon' || user.role === 'admin') && (
                <Link href="/demon" className={`${navLinkClass} text-red-600 hover:text-red-500 font-bold tracking-wider`}>
                  <FaSkull className="mr-2" /> DEMON
                </Link>
              )}
              
              <Link href="/dashboard" className={`${navLinkClass} ${router.pathname === '/dashboard' ? activeLinkClass : ''}`}>
                <FaTachometerAlt className="mr-2 text-blue-400" /> {mounted ? t('nav.dashboard') : 'Dashboard'}
              </Link>
              
              <Link href="/docs" className={`${navLinkClass} ${router.pathname === '/docs' ? activeLinkClass : ''}`}>
                <FaBook className="mr-2 text-yellow-400" /> {mounted ? t('nav.docs') : 'Docs'}
              </Link>

              <Link href="/profile" className={`${navLinkClass} ${router.pathname === '/profile' ? activeLinkClass : ''}`}>
                <FaUserCircle className="mr-2 text-green-400" /> {mounted ? t('nav.profile') : 'Profile'}
              </Link>

              <button
                onClick={logout}
                className="w-full md:w-auto px-5 py-2 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-full shadow-lg hover:shadow-red-500/30 hover:scale-105 transition-all duration-300 flex items-center justify-center"
              >
                <FaSignOutAlt className="mr-2" /> {mounted ? t('nav.logout') : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <Link href="/" className={`${navLinkClass} hover:text-purple-400`}>{mounted ? t('nav.home') : 'Home'}</Link>
              <Link href="/#features" className={`${navLinkClass} hover:text-pink-400`}>{mounted ? t('nav.features') : 'Features'}</Link>
              <Link href="/#how-it-works" className={`${navLinkClass} hover:text-red-400`}>{mounted ? t('nav.howItWorks') : 'How It Works'}</Link>
              <Link href="/#faq" className={`${navLinkClass} hover:text-yellow-400`}>{mounted ? t('nav.faq') : 'FAQ'}</Link>
              
              <Link
                href="/login"
                className="w-full md:w-auto px-6 py-2 bg-gradient-to-r from-blue-500 via-teal-500 to-green-500 text-white font-semibold rounded-full shadow-lg hover:shadow-blue-500/30 hover:scale-105 transition-all duration-300 flex items-center justify-center"
              >
                <FaSignInAlt className="mr-2" /> {mounted ? t('nav.login') : 'Login'}
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
