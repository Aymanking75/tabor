
import React from 'react';
import { Clock } from 'lucide-react';

const Logo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const scale = size === 'sm' ? 'scale-75' : size === 'lg' ? 'scale-150' : 'scale-100';
  
  return (
    <div className={`flex flex-col items-center ${scale} transition-all duration-500 hover:scale-105 group`}>
      <div className="relative h-24 w-32 flex items-center justify-center">
        
        {/* Brand Motion Lines (Orange Accents from Logo) */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 opacity-80 group-hover:translate-x-1 transition-transform">
          <div className="h-1.5 w-6 bg-[#FDBA74] rounded-full"></div>
          <div className="h-1.5 w-10 bg-[#FB923C] rounded-full"></div>
          <div className="h-1.5 w-8 bg-[#F97316] rounded-full"></div>
        </div>

        {/* Main Logo Icon Group */}
        <div className="relative ml-8">
          {/* Custom Map Pin with Check (Green Accents from Logo) */}
          <div className="relative w-16 h-16 filter drop-shadow-xl">
             <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="pinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                {/* Pin Shape */}
                <path 
                  d="M50 95 C50 95 15 65 15 40 A35 35 0 1 1 85 40 C85 65 50 95 50 95Z" 
                  fill="url(#pinGradient)"
                  className="transition-all duration-300"
                />
                {/* White Checkmark piercing the edge */}
                <path 
                  d="M30 45 L45 60 L80 25" 
                  fill="none" 
                  stroke="white" 
                  strokeWidth="12" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
             </svg>
          </div>

          {/* Floating Clock Overlay */}
          <div className="absolute -bottom-1 -right-2 w-9 h-9 bg-white rounded-full border-[3px] border-[#10B981] flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
            <Clock size={18} className="text-[#10B981]" strokeWidth={3} />
          </div>
        </div>
      </div>

      <div className="mt-2 text-center relative z-10">
        <h1 className="text-4xl font-black flex items-baseline tracking-tighter">
          <span className="text-[#10B981]">ta</span>
          <span className="text-[#2563EB]">bor</span>
        </h1>
        <p className="text-[11px] text-gray-400 font-extrabold uppercase tracking-[0.15em] mt-0.5 opacity-80">
          وداعاً للانتظار الطويل
        </p>
      </div>
    </div>
  );
};

export default Logo;
