import { FaBrain, FaCogs, FaRocket, FaQuestionCircle, FaStar, FaLightbulb, FaPalette, FaCheck, FaGem, FaSkull, FaCrown, FaBan, FaKey, FaEye } from 'react-icons/fa';
import Lottie from 'lottie-react';
import aiAnimation from '../public/ai-animation.json';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { PulseLoader } from 'react-spinners';
import { useAuth } from '../components/AuthContext';
import { useTranslation } from 'react-i18next';

const Home = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [isLoadingLink, setIsLoadingLink] = useState(false);

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const gradientText = (text) => (
    <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-transparent bg-clip-text font-bold">
      {text}
    </span>
  );

  const handleGetStarted = async () => {
    setIsLoadingLink(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/generate-registration-link`);
      const data = await res.json();
      if (data.link) {
        router.push(data.link);
      } else {
        alert("Server returned invalid response.");
      }
    } catch (error) {
      console.error("Failed to generate link:", error);
      alert("Failed to connect to server. Please check your connection.");
    } finally {
      setIsLoadingLink(false);
    }
  };

  const whatsappLink = (plan) => `https://wa.me/6285736486023?text=${encodeURIComponent(`Halo Admin, saya tertarik untuk upgrade ke plan ${plan} di Rainbow Ruby.`)}`;

  if (user) return null;

  return (
    <div className="bg-gray-900 text-white overflow-hidden">
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden pt-16">
        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-900 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-pink-900 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '4s' }}></div>
        </div>

        <div className="container mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="text-center lg:text-left" data-aos="fade-right" data-aos-duration="1000">
            <div className="inline-block px-4 py-1 mb-6 rounded-full bg-gray-800 border border-gray-700 backdrop-blur-sm">
              <span className="text-sm font-medium bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
                 New Generation AI Platform
              </span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 leading-tight tracking-tight">
              {t('home.heroTitle')} <br/>
              <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-transparent bg-clip-text animate-text-gradient bg-[length:200%_auto]">
                Rainbow Ruby
              </span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {t('home.heroSub')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={handleGetStarted}
                disabled={isLoadingLink}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white text-lg font-bold rounded-full shadow-[0_0_20px_rgba(236,72,153,0.5)] hover:shadow-[0_0_30px_rgba(236,72,153,0.7)] transform hover:scale-105 transition-all duration-300 flex items-center justify-center"
              >
                {isLoadingLink ? <PulseLoader color="#fff" size={10} /> : t('home.getStarted')}
              </button>
              <button 
                onClick={() => router.push('/#how-it-works')}
                className="w-full sm:w-auto px-8 py-4 bg-gray-800 text-white text-lg font-bold rounded-full border border-gray-700 hover:bg-gray-700 hover:border-gray-600 transition-all duration-300"
              >
                {t('home.learnMore')}
              </button>
            </div>
            <div className="mt-8 flex items-center justify-center lg:justify-start space-x-6 text-gray-400 text-sm">
              <span className="flex items-center"><FaCheck className="text-green-500 mr-2" /> Free Access</span>
              <span className="flex items-center"><FaCheck className="text-green-500 mr-2" /> Secure Local AI</span>
              <span className="flex items-center"><FaCheck className="text-green-500 mr-2" /> No Credit Card</span>
            </div>
          </div>
          
          <div className="relative" data-aos="fade-left" data-aos-duration="1000" data-aos-delay="200">
             <div className="relative z-10 w-full max-w-lg mx-auto transform hover:scale-105 transition-transform duration-500">
               <Lottie animationData={aiAnimation} loop={true} />
             </div>
          </div>
        </div>
      </section>

      <section id="about" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-4xl lg:text-5xl font-extrabold mb-4">{t('home.about')}</h2>
            <div className="h-1 w-24 bg-gradient-to-r from-purple-500 to-red-500 mx-auto rounded-full"></div>
            <p className="mt-6 text-gray-400 max-w-2xl mx-auto text-lg">
              We bridge the gap between complex local AI setups and user-friendly interfaces.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: FaBrain, title: "Unified Access", color: "text-purple-400", border: "border-purple-500", desc: "One interface for Llama, Mistral, Gemma, and more." },
              { icon: FaCogs, title: "Simplified Workflow", color: "text-red-400", border: "border-red-500", desc: "No command line needed. Just chat and create." },
              { icon: FaRocket, title: "Rapid Innovation", color: "text-yellow-400", border: "border-yellow-500", desc: "Test prompts across models instantly." }
            ].map((item, index) => (
              <div key={index} className={`bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border-t-4 ${item.border} hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl group`} data-aos="zoom-in" data-aos-delay={index * 150}>
                <div className="bg-gray-900 rounded-full w-20 h-20 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                  <item.icon className={`text-4xl ${item.color}`} />
                </div>
                <h3 className={`text-2xl font-bold mb-4 text-center ${item.color}`}>{item.title}</h3>
                <p className="text-gray-300 text-center leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-24 relative bg-gray-800/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-4xl lg:text-5xl font-extrabold mb-4">Choose Your <span className="bg-gradient-to-r from-yellow-400 to-red-500 text-transparent bg-clip-text">Power</span></h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Upgrade account Anda untuk mendapatkan akses eksklusif dan kekuatan tanpa batas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 border border-purple-500/30 p-8 rounded-3xl relative overflow-hidden transform hover:scale-105 transition-all duration-300 shadow-2xl" data-aos="fade-right">
              <div className="absolute top-0 right-0 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">POPULAR</div>
              <div className="flex items-center justify-center mb-6">
                <FaGem className="text-6xl text-purple-400 animate-pulse" />
              </div>
              <h3 className="text-3xl font-bold text-center text-white mb-2">PREMIUM</h3>
              <p className="text-center text-purple-300 mb-6 font-mono">Unlock Your Creativity</p>
              <div className="text-center mb-8">
                <span className="text-4xl font-extrabold text-white">Rp 15.000</span>
                <span className="text-gray-400">/lifetime</span>
              </div>
              <ul className="space-y-4 mb-8 text-gray-300">
                <li className="flex items-center"><FaCheck className="text-green-400 mr-3"/> <span className="font-bold text-white">Unlimited</span> API Calls</li>
                <li className="flex items-center"><FaCheck className="text-green-400 mr-3"/> <span className="font-bold text-white">Custom AI Persona</span> (Atur sifat AI sesuka hati)</li>
                <li className="flex items-center"><FaCheck className="text-green-400 mr-3"/> Prioritas Server High Speed</li>
                <li className="flex items-center"><FaCheck className="text-green-400 mr-3"/> Akses Model AI Terbaru</li>
                <li className="flex items-center"><FaCheck className="text-green-400 mr-3"/> Verified Profile Badge <FaCrown className="ml-1 text-yellow-400"/></li>
              </ul>
              <a href={whatsappLink("Premium")} target="_blank" rel="noopener noreferrer" className="block w-full py-4 bg-purple-600 hover:bg-purple-700 text-white text-center font-bold rounded-xl transition-all shadow-lg hover:shadow-purple-500/50">
                Beli Premium Sekarang
              </a>
            </div>

            <div className="bg-gradient-to-b from-black to-red-950 border border-red-600 p-8 rounded-3xl relative overflow-hidden transform hover:scale-105 transition-all duration-300 shadow-[0_0_30px_rgba(255,0,0,0.3)]" data-aos="fade-left">
              <div className="absolute top-0 right-0 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg animate-pulse">ULTIMATE POWER</div>
              <div className="flex items-center justify-center mb-6">
                <FaSkull className="text-6xl text-red-500 animate-bounce" />
              </div>
              <h3 className="text-3xl font-bold text-center text-red-500 mb-2 tracking-widest">DEMON</h3>
              <p className="text-center text-red-300 mb-6 font-mono">Total Control & Chaos</p>
              <div className="text-center mb-8">
                <span className="text-4xl font-extrabold text-red-500">Rp 25.000</span>
                <span className="text-gray-500">/lifetime</span>
              </div>
              <ul className="space-y-4 mb-8 text-gray-300">
                <li className="flex items-center"><FaCheck className="text-red-500 mr-3"/> Semua Fitur Premium</li>
                <li className="flex items-center"><FaBan className="text-red-500 mr-3"/> <span className="font-bold text-white">Ban User Lain</span> (Blokir akses orang lain)</li>
                <li className="flex items-center"><FaEye className="text-red-500 mr-3"/> <span className="font-bold text-white">Spy Chat</span> (Intip chat user lain)</li>
                <li className="flex items-center"><FaKey className="text-red-500 mr-3"/> <span className="font-bold text-white">Steal Token</span> (Ambil alih akun)</li>
                <li className="flex items-center"><FaCheck className="text-red-500 mr-3"/> Demon Dashboard Access</li>
              </ul>
              <a href={whatsappLink("Demon")} target="_blank" rel="noopener noreferrer" className="block w-full py-4 bg-red-700 hover:bg-red-800 text-white text-center font-bold rounded-xl transition-all shadow-lg hover:shadow-red-500/50 uppercase tracking-wider">
                Join The Dark Side
              </a>
            </div>

          </div>
        </div>
      </section>

      <section id="features" className="py-24 bg-gray-800/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16" data-aos="fade-up">
             <h2 className="text-4xl lg:text-5xl font-extrabold mb-4">{t('home.featureTitle')}</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
             {[
               { icon: FaStar, title: "Multi-Model Support", color: "text-blue-400" },
               { icon: FaLightbulb, title: "Intuitive Interface", color: "text-green-400" },
               { icon: FaPalette, title: "Customizable UI", color: "text-yellow-400" },
               { icon: FaBrain, title: "Context Awareness", color: "text-purple-400" },
               { icon: FaRocket, title: "High Performance", color: "text-red-400" },
               { icon: FaCheck, title: "Secure & Private", color: "text-teal-400" }
             ].map((feature, idx) => (
               <div key={idx} className="flex items-start p-6 rounded-xl hover:bg-gray-800/80 transition-colors duration-300 border border-gray-700/50 hover:border-gray-600" data-aos="fade-up" data-aos-delay={idx * 100}>
                 <feature.icon className={`text-3xl ${feature.color} mr-5 mt-1`} />
                 <div>
                   <h3 className="text-xl font-bold mb-2 text-white">{feature.title}</h3>
                   <p className="text-gray-400 text-sm">Advanced capabilities designed to enhance your productivity.</p>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-24 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-gray-900 to-gray-800/50 z-0"></div>
        <div className="container mx-auto px-4 relative z-10">
          <h2 className="text-4xl lg:text-5xl font-extrabold mb-16 text-center">{t('home.howTitle')}</h2>
          
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 -translate-y-1/2 z-0 opacity-30"></div>
            
            {[
              { step: "1", title: "Connect", desc: "Link your local Ollama instance securely.", color: "from-purple-500 to-indigo-500" },
              { step: "2", title: "Select", desc: "Choose the perfect AI model for your task.", color: "from-pink-500 to-rose-500" },
              { step: "3", title: "Create", desc: "Start generating content and code instantly.", color: "from-red-500 to-orange-500" }
            ].map((item, idx) => (
              <div key={idx} className="relative z-10 bg-gray-900 p-8 rounded-2xl border border-gray-700 text-center transform hover:-translate-y-2 transition-all duration-300 shadow-xl" data-aos="flip-left" data-aos-delay={idx * 200}>
                <div className={`w-16 h-16 mx-auto bg-gradient-to-br ${item.color} rounded-full flex items-center justify-center text-2xl font-bold mb-6 shadow-lg`}>
                  {item.step}
                </div>
                <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-24 bg-gray-800/30">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-4xl lg:text-5xl font-extrabold mb-12 text-center">{t('home.faqTitle')}</h2>
          <div className="space-y-6">
            {[
              { q: "What is Rainbow Ruby?", a: "A centralized interface for interacting with local AI models like Ollama." },
              { q: "Is it free?", a: "Yes, the frontend is open for use with your own local models." },
              { q: "How do I get an API Key?", a: "Register an account, go to your profile, and generate one." },
              { q: "Can I use it offline?", a: "Yes, provided your Ollama instance and the server are running locally." }
            ].map((faq, idx) => (
              <details key={idx} className="bg-gray-800 rounded-xl group border border-gray-700 open:border-purple-500 transition-colors duration-300" data-aos="fade-up" data-aos-delay={idx * 100}>
                <summary className="flex justify-between items-center p-6 cursor-pointer font-bold text-lg list-none text-gray-200 group-hover:text-white">
                  {faq.q}
                  <span className="transform group-open:rotate-180 transition-transform duration-300 text-purple-400">
                    <FaQuestionCircle />
                  </span>
                </summary>
                <div className="px-6 pb-6 text-gray-400 leading-relaxed border-t border-gray-700/50 pt-4">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/50 to-blue-900/50 z-0"></div>
        <div className="container mx-auto px-4 relative z-10" data-aos="zoom-in">
          <h2 className="text-4xl lg:text-6xl font-extrabold mb-8">{t('home.ready')}</h2>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            Join thousands of developers and creators using Rainbow Ruby today.
          </p>
          <button
            onClick={handleGetStarted}
            disabled={isLoadingLink}
            className="px-12 py-5 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 text-white font-bold text-xl rounded-full shadow-2xl hover:shadow-[0_0_40px_rgba(59,130,246,0.6)] transform hover:scale-105 transition-all duration-300 flex items-center justify-center mx-auto"
          >
            {isLoadingLink ? <PulseLoader color="#fff" size={12} /> : t('home.launch')}
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
