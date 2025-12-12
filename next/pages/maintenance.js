import Lottie from 'lottie-react';
import loadingAnimation from '../public/loading-animation.json';
import { FaTools } from 'react-icons/fa';
import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

const MaintenancePage = () => {
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.isAdmin) {
      router.push('/admin/dashboard');
    }
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-4 text-center">
      <div className="w-64 h-64 mb-8">
        <Lottie animationData={loadingAnimation} loop={true} />
      </div>
      <h1 className="text-5xl font-extrabold mb-4 text-yellow-500 flex items-center justify-center">
        <FaTools className="mr-4" /> Maintenance Mode
      </h1>
      <p className="text-xl text-gray-300 max-w-lg mb-8">
        We are currently upgrading Rainbow Ruby to serve you better. 
        Please check back soon!
      </p>
      {user && (
        <button 
          onClick={logout} 
          className="px-6 py-2 bg-red-600 rounded-full hover:bg-red-700 transition"
        >
          Logout
        </button>
      )}
    </div>
  );
};

export default MaintenancePage;
