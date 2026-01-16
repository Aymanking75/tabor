
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  timestamp: number;
  waitTimeMinutes: number;
  onFinish?: () => void;
  size?: 'sm' | 'lg';
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ timestamp, waitTimeMinutes, onFinish, size = 'sm' }) => {
  const { i18n } = useTranslation();
  const targetTime = timestamp + (waitTimeMinutes * 60 * 1000);
  const [timeLeft, setTimeLeft] = useState(targetTime - Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = targetTime - Date.now();
      if (remaining <= 0) {
        clearInterval(timer);
        setTimeLeft(0);
        if (onFinish) onFinish();
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTime, onFinish]);

  const minutes = Math.floor((timeLeft / 1000 / 60) % 60);
  const seconds = Math.floor((timeLeft / 1000) % 60);

  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const isUrgent = minutes < 5;

  if (size === 'lg') {
    return (
      <div className="flex flex-col items-center">
        <div className={`text-5xl font-black tracking-tighter tabular-nums ${isUrgent ? 'text-red-500 animate-pulse' : 'text-blue-600'}`}>
          {formattedTime}
        </div>
        <div className="flex items-center gap-1.5 mt-2 text-gray-400 text-[10px] font-black uppercase tracking-widest">
          <Clock size={12} />
          {i18n.language === 'ar' ? 'الوقت المتبقي' : 'REMAINING TIME'}
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-black tabular-nums transition-colors ${isUrgent ? 'bg-red-50 text-red-500 border-red-100 animate-pulse' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
      <Clock size={12} />
      <span>{formattedTime}</span>
    </div>
  );
};

export default CountdownTimer;
