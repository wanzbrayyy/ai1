import { FaGithub, FaHeart } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-6 mt-8 shadow-inner">
      <div className="container mx-auto text-center">
        <p className="text-lg mb-2">
          Made with <FaHeart className="inline text-red-500 animate-pulse" /> by Rainbow Ruby Team
        </p>
        <p className="text-sm mb-4">
          &copy; {new Date().getFullYear()} Rainbow Ruby. All rights reserved.
        </p>
        <div className="flex justify-center space-x-4">
          <a
            href="https://github.com/wanzbrayyy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-purple-400 transition-colors duration-300"
          >
            <FaGithub className="h-6 w-6" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
