import { motion } from 'framer-motion';
import { 
  User, 
  UploadCloud, 
  Bookmark, 
  History, 
  Moon, 
  Sun, 
  Bell, 
  MessageSquare, 
  Shield, 
  Info, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  ShieldCheck,
  Mail,
  School,
  MapPin,
  Calendar
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { auth, db } from '../lib/firebase';
import { signOut, updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { AnimatePresence } from 'framer-motion';

export function Settings() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notifications');
    return saved !== null ? JSON.parse(saved) : true;
  });
  
  const darkMode = theme === 'dark';
  const { setUser } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || '');
  const [editCollege, setEditCollege] = useState(user?.college || '');
  const [editYear, setEditYear] = useState(user?.year || '');
  const [editCity, setEditCity] = useState(user?.city || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setEditName(user.displayName || '');
      setEditCollege(user.college || '');
      setEditYear(user.year || '');
      setEditCity(user.city || '');
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      // 1. Update Firebase Auth Profile
      await updateProfile(auth.currentUser!, { displayName: editName });

      // 2. Update Firestore Document
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        name: editName,
        college: editCollege,
        year: editYear,
        city: editCity
      });

      // 3. Update Local Store
      setUser({
        ...user,
        displayName: editName,
        college: editCollege,
        year: editYear,
        city: editCity
      });

      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const sections = [
    {
      title: "Activity",
      items: [
        { icon: UploadCloud, label: "My Uploads", color: "text-blue-600", bg: "bg-blue-50", path: "/my-notes" },
        { icon: Bookmark, label: "Saved Notes", color: "text-emerald-600", bg: "bg-emerald-50", path: "/saved-notes" },
        { icon: History, label: "Download History", color: "text-orange-600", bg: "bg-orange-50", path: "/download-history" },
      ]
    },
    {
      title: "Preferences",
      items: [
        { 
          icon: darkMode ? Moon : Sun, 
          label: "Dark Mode", 
          color: "text-purple-600", 
          bg: "bg-purple-50",
          isToggle: true,
          value: mounted ? darkMode : false,
          onToggle: () => setTheme(darkMode ? 'light' : 'dark')
        },
        { 
          icon: Bell, 
          label: "Notifications", 
          color: "text-yellow-600", 
          bg: "bg-yellow-50",
          isToggle: true,
          value: notifications,
          onToggle: () => setNotifications(!notifications)
        },
      ]
    },
    {
      title: "Support & Legal",
      items: [
        { icon: MessageSquare, label: "Feedback", color: "text-pink-600", bg: "bg-pink-50", path: "/feedback" },
        { icon: HelpCircle, label: "Help & Support", color: "text-cyan-600", bg: "bg-cyan-50", path: "/help" },
        { icon: Shield, label: "Privacy Policy", color: "text-indigo-600", bg: "bg-indigo-50", path: "/privacy" },
        { icon: Info, label: "About Us", color: "text-slate-600", bg: "bg-slate-50", path: "/about" },
      ]
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Profile Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 md:p-10 rounded-[3rem] relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative">
          <div className="relative">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-4xl md:text-5xl font-black text-green-700 border-4 border-white shadow-2xl shadow-green-500/20">
              {user?.displayName?.[0] || user?.email?.[0].toUpperCase() || 'U'}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-white rounded-2xl flex items-center justify-center text-white shadow-lg">
              <ShieldCheck size={16} />
            </div>
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-2">
            <h1 className="text-3xl md:text-4xl font-black text-foreground">{user?.displayName || 'Student User'}</h1>
            <p className="text-muted-foreground font-medium flex items-center justify-center md:justify-start gap-2">
              <Mail size={16} />
              {user?.email}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
              {user?.college && (
                <span className="px-4 py-1.5 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-100 flex items-center gap-2">
                  <School size={14} />
                  {user.college}
                </span>
              )}
              {user?.year && (
                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 flex items-center gap-2">
                  <Calendar size={14} />
                  {user.year}
                </span>
              )}
              {user?.city && (
                <span className="px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 flex items-center gap-2">
                  <MapPin size={14} />
                  {user.city}
                </span>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => setIsEditModalOpen(true)}
            className="px-6 py-3 bg-white border border-border text-sm font-bold rounded-2xl hover:bg-gray-50 transition-all shadow-sm active:scale-95"
          >
            Edit Profile
          </button>
        </div>
      </motion.div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass border-white/60 rounded-[3rem] overflow-hidden shadow-2xl"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              
              <div className="p-8 md:p-10 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-foreground">Edit Profile</h2>
                  <button 
                    onClick={() => setIsEditModalOpen(false)}
                    className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
                  >
                    <ChevronRight size={24} className="rotate-90" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Full Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                      placeholder="Moogi Bharath"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">College</label>
                      <input
                        type="text"
                        value={editCollege}
                        onChange={(e) => setEditCollege(e.target.value)}
                        className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                        placeholder="GITAM University"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Year</label>
                      <input
                        type="text"
                        value={editYear}
                        onChange={(e) => setEditYear(e.target.value)}
                        className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                        placeholder="3rd Year"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">City</label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                      placeholder="Visakhapatnam"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="flex-[2] py-4 bg-green-600 text-white font-black rounded-2xl hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {sections.map((section, idx) => (
          <motion.div key={idx} variants={itemVariants} className="space-y-4">
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] ml-4">
              {section.title}
            </h3>
            <div className="glass rounded-[2.5rem] overflow-hidden border-white/60">
              {section.items.map((item, itemIdx) => (
                <div 
                  key={itemIdx}
                  className={`border-b border-white/40 last:border-0`}
                >
                  {item.path ? (
                    <Link 
                      to={item.path}
                      className="flex items-center justify-between p-5 hover:bg-white/40 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 ${item.bg} rounded-2xl flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                          <item.icon size={22} />
                        </div>
                        <span className="font-bold text-sm text-foreground">{item.label}</span>
                      </div>
                      <ChevronRight size={18} className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </Link>
                  ) : (
                    <button 
                      className={`w-full flex items-center justify-between p-5 hover:bg-white/40 transition-colors cursor-pointer group outline-none focus:bg-white/40`}
                      onClick={item.onToggle}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 ${item.bg} rounded-2xl flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                          <item.icon size={22} />
                        </div>
                        <span className="font-bold text-sm text-foreground">{item.label}</span>
                      </div>
                      
                      <div className={`w-12 h-6 rounded-full transition-colors relative ${item.value ? 'bg-green-500' : 'bg-gray-200'}`}>
                        <motion.div 
                          animate={{ x: item.value ? 24 : 4 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                        />
                      </div>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        {/* Danger Zone */}
        <motion.div variants={itemVariants} className="space-y-4">
          <h3 className="text-xs font-black text-red-500/60 uppercase tracking-[0.2em] ml-4">
            Danger Zone
          </h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border-red-100 bg-red-50/5">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-between p-5 hover:bg-red-50 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform duration-300">
                  <LogOut size={22} />
                </div>
                <span className="font-bold text-sm text-red-600">Sign Out</span>
              </div>
              <ChevronRight size={18} className="text-red-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </motion.div>

      {/* Footer Info */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center space-y-1 py-8"
      >
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Notes Hub v1.2.0</p>
        <p className="text-[10px] text-muted-foreground/60 font-medium">Made with ❤️ for students worldwide</p>
      </motion.div>
    </div>
  );
}
