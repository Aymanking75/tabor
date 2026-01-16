
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft, Zap, Volume2, Crown, CheckCircle2 } from 'lucide-react';
import Logo from './Logo';

interface OnboardingViewProps {
  onFinish: () => void;
}

const OnboardingView: React.FC<OnboardingViewProps> = ({ onFinish }) => {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState(0);
  const isAr = i18n.language === 'ar';

  const steps = [
    {
      title: isAr ? 'وداعاً للانتظار التقليدي' : 'Goodbye to Traditional Waiting',
      description: isAr ? 'احجز مكانك في الطابور من منزلك وراقب دورك لحظة بلحظة.' : 'Book your spot in the queue from home and monitor your turn in real-time.',
      icon: <Zap className="text-blue-500" size={48} />,
      color: 'bg-blue-50'
    },
    {
      title: isAr ? 'تنبيهات صوتية ذكية' : 'Smart Voice Alerts',
      description: isAr ? 'نظامنا يستخدم الذكاء الاصطناعي لمناداة اسمك وإبلاغك بالمدة المتبقية بصوت واضح.' : 'Our system uses AI to call your name and inform you of the remaining time clearly.',
      icon: <Volume2 className="text-emerald-500" size={48} />,
      color: 'bg-emerald-50'
    },
    {
      title: isAr ? 'أولوية قصوى للأعضاء' : 'Priority for Members',
      description: isAr ? 'انضم لخدمة VIP وتجاوز طوابير الانتظار الطويلة في المستشفيات والمؤسسات.' : 'Join VIP service and skip long queues in hospitals and public institutions.',
      icon: <Crown className="text-amber-500" size={48} />,
      color: 'bg-amber-50'
    }
  ];

  const next = () => {
    if (step < steps.length - 1) setStep(step + 1);
    else onFinish();
  };

  return (
    <div className="h-full flex flex-col bg-white animate-in fade-in duration-500">
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="mb-12">
          <Logo size="lg" />
        </div>
        
        <div className={`w-24 h-24 ${steps[step].color} rounded-[2.5rem] flex items-center justify-center mb-8 shadow-inner animate-bounce`}>
          {steps[step].icon}
        </div>

        <h2 className="text-2xl font-black text-gray-900 mb-4 tracking-tight">
          {steps[step].title}
        </h2>
        <p className="text-gray-500 font-bold leading-relaxed mb-12">
          {steps[step].description}
        </p>

        <div className="flex gap-2 mb-12">
          {steps.map((_, i) => (
            <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-blue-600' : 'w-2 bg-gray-200'}`} />
          ))}
        </div>
      </div>

      <div className="p-8">
        <button 
          onClick={next}
          className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-transform"
        >
          <span>{step === steps.length - 1 ? (isAr ? 'ابدأ الآن' : 'Get Started') : (isAr ? 'التالي' : 'Next')}</span>
          <ChevronRight className={isAr ? 'rotate-180' : ''} />
        </button>
      </div>
    </div>
  );
};

export default OnboardingView;
