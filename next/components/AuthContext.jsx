import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { translations } from '../utils/translations';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('en');
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('token');
    const username = Cookies.get('username');
    const apiKey = Cookies.get('apiKey');
    const role = Cookies.get('role');
    const savedLang = Cookies.get('language') || 'en';

    setLanguage(savedLang);

    if (token && username) {
      setUser({ username, token, apiKey, role, isAdmin: role === 'admin' });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const login = (userData) => {
    Cookies.set('token', userData.token, { expires: 7 });
    Cookies.set('username', userData.username, { expires: 7 });
    if (userData.apiKey) Cookies.set('apiKey', userData.apiKey, { expires: 7 });
    Cookies.set('role', userData.role, { expires: 7 });
    setUser({ ...userData, isAdmin: userData.role === 'admin' });
  };

  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('username');
    Cookies.remove('apiKey');
    Cookies.remove('role');
    setUser(null);
    router.push('/login');
  };

  const updateApiKey = (newApiKey) => {
    Cookies.set('apiKey', newApiKey, { expires: 7 });
    setUser(prev => ({ ...prev, apiKey: newApiKey }));
  };

  const changeLanguage = (langCode) => {
    setLanguage(langCode);
    Cookies.set('language', langCode, { expires: 365 });
    router.reload();
  };

  const t = (key) => {
    return translations[language]?.[key] || translations['en'][key] || key;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateApiKey, loading, language, changeLanguage, t }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
