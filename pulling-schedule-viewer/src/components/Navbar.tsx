'use client';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Clock, Search, Settings, LogOut, CalendarDays } from 'lucide-react';
import { logout } from '../app/actions/auth';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Teachers', path: '/teachers' },
  { icon: Clock, label: 'Periods', path: '/periods' },
  { icon: Search, label: 'Search', path: '/search' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <>
      <nav className="hidden lg:flex flex-col w-[240px] fixed left-0 top-0 bottom-0 bg-navy text-white z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-terracotta-400 to-terracotta-600 flex items-center justify-center shadow-md">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight">PS Viewer</h1>
            <p className="text-[10px] text-[#94A3B8]">Testing Coordination</p>
          </div>
        </div>
        <div className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            return (
              <button key={item.path} onClick={() => router.push(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all border-l-4 ${isActive ? 'border-terracotta bg-white/5 text-white' : 'border-transparent text-[#94A3B8] hover:text-white hover:bg-white/5'}`}>
                <item.icon className="w-[18px] h-[18px]" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
        <div className="p-4 border-t border-white/10 space-y-3">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
            <LogOut className="w-[18px] h-[18px]" />
            <span>Logout</span>
          </button>
        </div>
      </nav>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#E2E8F0] z-50 flex items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          return (
            <button key={item.path} onClick={() => router.push(item.path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg ${isActive ? 'text-terracotta' : 'text-[#94A3B8]'}`}>
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
