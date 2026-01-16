
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, Lock, ArrowRight, Github, Chrome } from 'lucide-react';
import Logo from './Logo';

interface LoginViewProps {
  onLogin: () => void;
  onNavigateToSignUp: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin, onNavigateToSignUp }) => {
  const { t, i18n } = useTranslation();
  const [phone, setPhone] = useState('');
  const isAr = i18n.language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="h-full flex flex-col bg-white px-8 py-12 animate-in slide-in-from-bottom-10 duration-700">
      <div className="mb-12 flex justify-center">
        <Logo size="md" />
      </div>

      <div className="mb-10">
        <h2 className="text-3xl font-black text-gray-900 mb-2">{isAr ? 'تسجيل الدخول' : 'Sign In'}</h2>
        <p className="text-gray-500 font-bold">{isAr ? 'مرحباً بك مجدداً في نظام طابور الذكي' : 'Welcome back to Tabor Smart System'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'رقم الهاتف' : 'Phone Number'}</label>
          <div className="relative">
            <Phone className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={20} />
            <input 
              required
              type="tel" 
              placeholder="+213 000 000 000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 focus:border-[#2563EB] outline-none transition-all`}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">{isAr ? 'كلمة المرور' : 'Password'}</label>
          <div className="relative">
            <Lock className={`absolute ${isAr ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-gray-300`} size={20} />
            <input 
              required
              type="password" 
              placeholder="••••••••"
              className={`w-full ${isAr ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 focus:border-[#2563EB] outline-none transition-all`}
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-5 bg-[#2563EB] text-white rounded-[2rem] font-black text-lg shadow-xl shadow-blue-100 flex items-center justify-center gap-3 hover:bg-blue-700 active:scale-95 transition-all"
        >
          <span>{isAr ? 'دخول' : 'Login'}</span>
          <ArrowRight className={isAr ? 'rotate-180' : ''} />
        </button>
      </form>

      <div className="mt-12 space-y-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <span className="relative bg-white px-4 text-xs font-black text-gray-300 uppercase tracking-widest">{isAr ? 'أو عبر' : 'Or continue with'}</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button className="flex items-center justify-center gap-2 py-4 bg-gray-50 rounded-2xl font-black text-xs hover:bg-gray-100 transition-all">
            <Chrome size={18} /> Google
          </button>
          <button className="flex items-center justify-center gap-2 py-4 bg-gray-50 rounded-2xl font-black text-xs hover:bg-gray-100 transition-all">
            <Github size={18} /> Github
          </button>
        </div>
      </div>

      <p className="mt-auto text-center text-xs font-bold text-gray-400">
        {isAr ? 'ليس لديك حساب؟' : "Don't have an account?"} <button onClick={onNavigateToSignUp} className="text-[#2563EB] font-black underline ml-1">{isAr ? 'إنشاء حساب جديد' : 'Sign Up'}</button>
      </p>
    </div>
  );
};

export default LoginView;
