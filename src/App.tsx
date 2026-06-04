import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useState, useEffect } from 'react';
import { Home } from './pages/Home';
import { Browse } from './pages/Browse';
import { NoteDetail } from './pages/NoteDetail';
import { Upload } from './pages/Upload';
import { MyNotes } from './pages/MyNotes';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Sidebar } from './components/Sidebar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ForgotPassword } from './pages/ForgotPassword';
import { ManageSubjects } from './pages/ManageSubjects';
import { Settings } from './pages/Settings';
import { SavedNotes } from './pages/SavedNotes';
import { DownloadHistory } from './pages/DownloadHistory';
import { Feedback } from './pages/Feedback';
import { HelpSupport } from './pages/HelpSupport';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { AboutUs } from './pages/AboutUs';
import { Menu, GraduationCap, LogOut, Bell } from 'lucide-react';
import { useAuthStore } from './store/authStore';
import { auth } from './lib/firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatAssistant } from './components/ChatAssistant';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function AnimatedRoutes() {
  const location = useLocation();
  const { user } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
  };

  // Close sidebar on route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-[#fafdfb]">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-green-400/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-emerald-400/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />
      
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Header */}
        <header className="lg:hidden h-20 glass border-b border-white/40 flex items-center justify-between px-6 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 10 }}
              className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-500/20"
            >
              <GraduationCap size={22} />
            </motion.div>
            <span className="text-xl font-black text-gradient">
              Notes Hub
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            {user && (
              <button className="p-2.5 text-muted-foreground hover:text-green-600 hover:bg-green-50 rounded-xl transition-all">
                <Bell size={20} />
              </button>
            )}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2.5 bg-green-600 text-white rounded-xl shadow-lg shadow-green-600/20 hover:bg-green-700 transition-all active:scale-95"
            >
              <Menu size={22} />
            </button>
          </div>
        </header>

        <main className="flex-1 relative z-10 overflow-x-hidden overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="p-4 md:p-8 lg:p-12"
            >
              <div className="max-w-6xl mx-auto">
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/notes" element={<ProtectedRoute><Browse /></ProtectedRoute>} />
                  <Route path="/notes/:id" element={<ProtectedRoute><NoteDetail /></ProtectedRoute>} />
                  <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
                  <Route path="/my-notes" element={<ProtectedRoute><MyNotes /></ProtectedRoute>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/subjects" element={<ProtectedRoute><ManageSubjects /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                  <Route path="/saved-notes" element={<ProtectedRoute><SavedNotes /></ProtectedRoute>} />
                  <Route path="/download-history" element={<ProtectedRoute><DownloadHistory /></ProtectedRoute>} />
                  <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
                  <Route path="/help" element={<ProtectedRoute><HelpSupport /></ProtectedRoute>} />
                  <Route path="/privacy" element={<ProtectedRoute><PrivacyPolicy /></ProtectedRoute>} />
                  <Route path="/about" element={<ProtectedRoute><AboutUs /></ProtectedRoute>} />
                </Routes>
              </div>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* RAG Chat Assistant */}
      {user && <ChatAssistant />}
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light">
        <Router>
          <AnimatedRoutes />
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

