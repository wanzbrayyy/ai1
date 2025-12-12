import { useState } from 'react';
import { FaArrowRight, FaCheck } from 'react-icons/fa';

const OnboardingTour = ({ isActive, onComplete }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      target: 'chat-history-sidebar',
      title: 'Chat History',
      description: 'Access your previous conversations here. You can switch between sessions anytime.',
      position: 'top-20 left-20'
    },
    {
      target: 'model-selector',
      title: 'AI Model Selector',
      description: 'Choose the perfect AI brain for your task. Switch between coding, creative, or general models.',
      position: 'top-20 right-20'
    },
    {
      target: 'chat-input-area',
      title: 'Command Center',
      description: 'Type your prompts here. Use the templates for quick actions like coding or creative writing.',
      position: 'bottom-32 left-1/2 transform -translate-x-1/2'
    }
  ];

  if (!isActive) return null;

  const currentStep = steps[step];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center pointer-events-auto">
      <div className={`relative bg-gray-800 border border-purple-500 p-6 rounded-2xl shadow-[0_0_50px_rgba(168,85,247,0.4)] w-80 animate-fade-in-up`}>
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">Tour {step + 1}/{steps.length}</span>
          <button onClick={onComplete} className="text-gray-400 hover:text-white text-xs underline">Skip</button>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{currentStep.title}</h3>
        <p className="text-gray-300 text-sm mb-6 leading-relaxed">
          {currentStep.description}
        </p>
        <button 
          onClick={handleNext}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-2 rounded-lg font-bold text-white flex items-center justify-center gap-2 hover:opacity-90 transition"
        >
          {step === steps.length - 1 ? 'Finish Tour' : 'Next'} {step === steps.length - 1 ? <FaCheck/> : <FaArrowRight/>}
        </button>
      </div>
    </div>
  );
};

export default OnboardingTour;
