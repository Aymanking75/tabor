
import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Home, Calendar, User as UserIcon, LifeBuoy, Globe, Bell, X, CheckCircle2, AlertCircle, Info, ChevronLeft, Volume2 } from 'lucide-react';
import { Organization, Booking, BookingStatus, User } from './types';
import { MOCK_ORGS, INITIAL_BOOKINGS } from './services/mockData';
import UserView from './components/UserView';
import TicketView from './components/TicketView';
import SupportView from './components/SupportView';
import AdminDashboard from './components/AdminDashboard';
import OrgOnboardingView from './components/OrgOnboardingView';
import ProfileView from './components/ProfileView';
import VIPDashboard from './components/VIPDashboard';
import Logo from './components/Logo';
import OnboardingView from './components/OnboardingView';
import LoginView from './components/LoginView';
import SignUpView from './components/SignUpView';
import { generateCompletionAnnouncement, generateBookingAnnouncement } from './services/geminiService';

type ToastType = 'success' | 'info' | 'warning' | 'error' | 'voice';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: ToastType;
}

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [currentView, setCurrentView] = useState<'onboarding' | 'login' | 'signup' | 'home' | 'ticket' | 'profile' | 'support' | 'admin' | 'onboarding_org' | 'vip_dashboard'>('onboarding');
  const [organizations, setOrganizations] = useState<Organization[]>(MOCK_ORGS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  const prevBookingsRef = useRef<Booking[]>(INITIAL_BOOKINGS);

  const [currentUser, setCurrentUser] = useState<User>({
    uid: 'u-user',
    name: 'خالد',
    phone: '+213 555 00 00 00',
    qr_code_hash: 'qwer-1234',
    is_vip: true,
    vip_plan: 'annual',
    vip_expiry: Date.now() + 31536000000,
    fcm_token: 'tok-123',
    photoURL: ''
  });

  useEffect(() => {
    document.documentElement.dir = i18n.dir();
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  const showNotification = useCallback((title: string, body: string, type: ToastType = 'info') => {
    const id = Date.now().toString();
    const newToast: Toast = { id, title, message: body, type };
    setToasts(prev => [newToast, ...prev].slice(0, 3));
    setTimeout(() => setToasts(prev => prev.filter(toast => toast.id !== id)), 5000);
  }, []);

  const handleCreateBooking = (orgId: string) => {
    const org = organizations.find(o => o.id === orgId);
    if (!org) return;

    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      userId: currentUser.uid,
      userName: currentUser.name,
      orgId: org.id,
      status: BookingStatus.WAITING,
      queue_number: `${org.category.charAt(0).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: Date.now(),
      is_vip: currentUser.is_vip,
      estimated_wait_time: org.avg_service_time * (org.current_queue_count || 1)
    };

    setBookings(prev => [newBooking, ...prev]);
    setCurrentView('ticket');
  };

  const handleUpdateStatus = (bookingId: string, status: BookingStatus) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status } : b));
  };

  const handleAdjustWaitTime = (bookingId: string, delta: number) => {
    setBookings(prev => prev.map(b => 
      b.id === bookingId 
        ? { ...b, estimated_wait_time: Math.max(0, (b.estimated_wait_time || 0) + delta) } 
        : b
    ));
    showNotification(
      i18n.language === 'ar' ? 'تعديل الوقت' : 'Time Adjusted',
      i18n.language === 'ar' ? `تم تعديل الوقت بمقدار ${delta} دقيقة` : `Wait time adjusted by ${delta} min`,
      'info'
    );
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success': return { icon: <CheckCircle2 className="text-[#10B981]" />, bg: 'bg-[#10B981]/10', border: 'border-[#10B981]/20' };
      case 'info': return { icon: <Info className="text-[#FB923C]" />, bg: 'bg-[#FB923C]/10', border: 'border-[#FB923C]/20' };
      default: return { icon: <Info className="text-blue-500" />, bg: 'bg-white/95', border: 'border-blue-200' };
    }
  };

  const activeBooking = bookings.find(b => 
    b.userId === currentUser.uid && 
    (b.status === BookingStatus.WAITING || b.status === BookingStatus.IN_SERVICE)
  );

  const isTabbedView = !['onboarding', 'login', 'signup'].includes(currentView);

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex justify-center items-start md:py-10">
      <div className="w-full max-w-md min-h-[850px] bg-white md:rounded-[3rem] md:shadow-2xl relative overflow-hidden flex flex-col border-[6px] border-white">
        
        {/* Toast Notifications */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[92%] z-[100] space-y-3 pointer-events-none">
          {toasts.map((toast) => {
            const styles = getToastStyles(toast.type);
            return (
              <div key={toast.id} className={`${styles.bg} backdrop-blur-xl border ${styles.border} p-5 rounded-[2rem] shadow-2xl flex items-start gap-4 pointer-events-auto animate-in slide-in-from-top-6 duration-500`}>
                <div className="mt-1 shrink-0 bg-white p-2 rounded-xl shadow-sm">{styles.icon}</div>
                <div className={`flex-1 ${i18n.dir() === 'rtl' ? 'text-right' : 'text-left'}`}>
                  <h4 className="text-[14px] font-black text-gray-900 leading-tight mb-1">{toast.title}</h4>
                  <p className="text-[11px] font-bold text-gray-500 leading-relaxed">{toast.message}</p>
                </div>
                <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="text-gray-400 p-1"><X size={16} /></button>
              </div>
            );
          })}
        </div>

        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {currentView === 'onboarding' && <OnboardingView onFinish={() => setCurrentView('login')} />}
          
          {currentView === 'login' && <LoginView onLogin={() => setCurrentView('home')} onNavigateToSignUp={() => setCurrentView('signup')} />}

          {currentView === 'signup' && (
            <SignUpView 
              onSignUp={(name, phone) => {
                setCurrentUser({...currentUser, name, phone});
                setCurrentView('home');
              }} 
              onNavigateToLogin={() => setCurrentView('login')} 
            />
          )}

          {isTabbedView && (
            <>
              <header className="px-8 pt-10 pb-6 flex flex-col items-center relative z-10">
                <div className="w-full flex justify-between items-start mb-6">
                  <button onClick={() => i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar')} className="p-3 glass-card rounded-2xl shadow-sm border border-white">
                    <Globe size={20} className="text-[#2563EB]" />
                  </button>
                  <Logo size="md" />
                  <div className="w-12 h-12 rounded-full border-2 border-white shadow-sm overflow-hidden bg-gray-200" onClick={() => setCurrentView('profile')}>
                     <img src={currentUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.name}`} alt="avatar" className="w-full h-full object-cover" />
                  </div>
                </div>
              </header>

              <main className="flex-1 px-8 pb-32 overflow-y-auto custom-scrollbar">
                {currentView === 'home' && (
                  <UserView 
                    organizations={organizations} 
                    bookings={bookings} 
                    user={currentUser} 
                    onJoinQueue={handleCreateBooking} 
                    onNavigate={setCurrentView}
                  />
                )}
                {currentView === 'ticket' && <TicketView booking={activeBooking} />}
                {currentView === 'support' && <SupportView />}
                {currentView === 'profile' && (
                  <ProfileView 
                    user={currentUser}
                    isAdminMode={isAdminMode}
                    onUpdateUser={setCurrentUser}
                    onToggleAdmin={() => {
                      setIsAdminMode(!isAdminMode);
                      setCurrentView(!isAdminMode ? 'admin' : 'profile');
                    }}
                    onRegisterPartner={() => setCurrentView('onboarding_org')}
                    onManageSubscription={() => setCurrentView('vip_dashboard')}
                  />
                )}
                {currentView === 'admin' && (
                  <AdminDashboard 
                    organizations={organizations} 
                    bookings={bookings} 
                    onUpdateStatus={handleUpdateStatus} 
                    onAdjustTime={handleAdjustWaitTime}
                  />
                )}
                {currentView === 'onboarding_org' && <OrgOnboardingView onComplete={(o) => {setOrganizations([...organizations, o]); setCurrentView('admin')}} onCancel={() => setCurrentView('profile')} />}
                {currentView === 'vip_dashboard' && <VIPDashboard user={currentUser} onBack={() => setCurrentView('profile')} onUpgrade={(p) => {setCurrentUser({...currentUser, is_vip: true, vip_plan: p})}} />}
              </main>

              <nav className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] glass-card border border-white p-2 rounded-3xl shadow-xl flex justify-around items-center z-50">
                {[
                  { id: 'home', icon: Home, label: t('home') },
                  { id: 'ticket', icon: Calendar, label: t('appointments') },
                  { id: 'support', icon: LifeBuoy, label: t('support') },
                  { id: 'profile', icon: UserIcon, label: t('profile') }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setCurrentView(item.id as any)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${currentView === item.id ? 'tabor-blue-gradient text-white shadow-lg' : 'text-gray-400'}`}
                  >
                    <item.icon size={22} />
                    <span className="text-[10px] font-bold">{item.label}</span>
                  </button>
                ))}
              </nav>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
