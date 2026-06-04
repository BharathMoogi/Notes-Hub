import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { 
  Home, 
  Search, 
  Upload, 
  FileText, 
  Library, 
  LogOut, 
  User,
  GraduationCap,
  X,
  Settings,
  ChevronRight,
  School,
  MapPin,
  Calendar,
  Mail,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
      onClose();
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Search, label: 'Browse', path: '/notes' },
    ...(user ? [
      { icon: Upload, label: 'Upload', path: '/upload' },
      { icon: FileText, label: 'My Notes', path: '/my-notes' },
      { icon: Library, label: 'Subjects', path: '/subjects' },
    ] : []),
  ];

  return (
    <>
      <AnimatePresence>
        {isProfileModalOpen && user && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProfileModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass border-white/60 rounded-[3rem] overflow-hidden shadow-2xl"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              
              <div className="p-8 md:p-12">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-3xl font-black text-green-700 border-4 border-white shadow-xl shadow-green-500/10">
                      {user.displayName?.[0] || user.email?.[0].toUpperCase() || 'U'}
                    </div>
                    <div className="flex flex-col">
                      <h2 className="text-2xl font-black text-foreground">{user.displayName || 'Student User'}</h2>
                      <div className="flex items-center gap-2 text-green-600 font-bold text-xs uppercase tracking-widest">
                        <ShieldCheck size={14} />
                        Verified Student
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsProfileModalOpen(false)}
                    className="p-3 bg-white/50 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all shadow-sm"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 bg-white/40 border border-white/60 rounded-3xl flex items-center gap-4 group hover:bg-white/60 transition-all shadow-sm">
                    <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                      <Mail size={22} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Email Address</span>
                      <span className="text-sm font-bold truncate text-foreground">{user.email}</span>
                    </div>
                  </div>

                  <div className="p-5 bg-white/40 border border-white/60 rounded-3xl flex items-center gap-4 group hover:bg-white/60 transition-all shadow-sm">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                      <School size={22} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">College / University</span>
                      <span className="text-sm font-bold truncate text-foreground">{user.college || 'Not specified'}</span>
                    </div>
                  </div>

                  <div className="p-5 bg-white/40 border border-white/60 rounded-3xl flex items-center gap-4 group hover:bg-white/60 transition-all shadow-sm">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                      <Calendar size={22} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Academic Year</span>
                      <span className="text-sm font-bold truncate text-foreground">{user.year || 'Not specified'}</span>
                    </div>
                  </div>

                  <div className="p-5 bg-white/40 border border-white/60 rounded-3xl flex items-center gap-4 group hover:bg-white/60 transition-all shadow-sm">
                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                      <MapPin size={22} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Current City</span>
                      <span className="text-sm font-bold truncate text-foreground">{user.city || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-white/60 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Profile Status</span>
                    <span className="text-xs font-bold text-green-600">Active Account</span>
                  </div>
                  <button 
                    onClick={() => setIsProfileModalOpen(false)}
                    className="px-6 py-3 bg-green-600 text-white font-black rounded-2xl hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 active:scale-95"
                  >
                    Close Profile
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Mobile Overlay */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-[60] lg:hidden backdrop-blur-md"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed lg:sticky top-0 left-0 h-[100dvh] w-72 p-6 flex flex-col gap-8 border-r border-white/40 glass z-[70] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand & Close Button */}
        <div className="flex items-center justify-between px-2">
          <Link to="/" onClick={onClose} className="flex items-center gap-3 group">
            <motion.div 
              whileHover={{ rotate: -10, scale: 1.1 }}
              className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-green-500/20 transition-transform"
            >
              <GraduationCap size={28} />
            </motion.div>
            <div className="flex flex-col">
              <span className="text-2xl font-black leading-none text-gradient">
                Notes Hub
              </span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">
                Student Platform
              </span>
            </div>
          </Link>
          <button 
            onClick={onClose} 
            className="lg:hidden p-2.5 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
          >
            <X size={22} />
          </button>
        </div>

        {/* User Profile Summary */}
        {user ? (
          <div className="px-2">
            <div 
              onClick={() => setIsProfileModalOpen(true)}
              className="p-4 bg-green-600/5 border border-green-600/10 rounded-[1.5rem] flex items-center gap-4 group cursor-pointer hover:bg-green-600/10 transition-colors"
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-green-700 font-bold border-2 border-white shadow-sm overflow-hidden">
                  {user.displayName?.[0] || user.email?.[0].toUpperCase() || 'U'}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="flex flex-col overflow-hidden flex-1">
                <span className="font-bold text-sm truncate text-foreground">{user.displayName || 'Student User'}</span>
                <span className="text-[11px] text-muted-foreground truncate">{user.email}</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ) : (
          <div className="px-2">
            <div className="p-4 bg-gray-50 border border-dashed border-gray-200 rounded-[1.5rem] flex flex-col gap-2">
              <p className="text-xs text-muted-foreground font-medium text-center">Unlock all features by signing in</p>
              <Link to="/login" onClick={onClose} className="text-xs font-bold text-green-600 text-center hover:underline">Sign In Now</Link>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 flex flex-col gap-2 px-2">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center justify-between px-4 py-3.5 rounded-2xl font-semibold transition-all duration-300 group ${
                  isActive 
                    ? 'bg-green-600 text-white shadow-xl shadow-green-600/20' 
                    : 'hover:bg-green-50 text-muted-foreground hover:text-green-600'
                }`}
              >
                <div className="flex items-center gap-4">
                  <item.icon size={22} className={isActive ? 'text-white' : 'text-muted-foreground group-hover:text-green-600 transition-colors'} />
                  <span className="text-[15px]">{item.label}</span>
                </div>
                {isActive && (
                  <motion.div layoutId="activeNav" className="w-1.5 h-1.5 bg-white rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="flex flex-col gap-3 p-2 mt-auto">
          {user ? (
            <>
              <Link
                to="/settings"
                onClick={onClose}
                className="flex items-center gap-4 px-4 py-3.5 rounded-2xl font-semibold text-muted-foreground hover:bg-gray-50 transition-all group"
              >
                <Settings size={22} className="group-hover:rotate-45 transition-transform duration-500" />
                <span className="text-[15px]">Settings</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-4 px-4 py-3.5 rounded-2xl font-semibold text-red-500 hover:bg-red-50 transition-all group"
              >
                <LogOut size={22} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-[15px]">Sign Out</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                onClick={onClose}
                className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-bold text-muted-foreground hover:bg-gray-50 transition-all"
              >
                <User size={20} />
                Login
              </Link>
              <Link
                to="/signup"
                onClick={onClose}
                className="flex items-center justify-center px-4 py-4 rounded-2xl font-bold bg-green-600 text-white hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 active:scale-95"
              >
                Join for Free
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

