import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, UserPlus, GraduationCap, Eye, EyeOff, Sparkles, CheckCircle2, School, MapPin, Calendar } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [year, setYear] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
        const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
        const { db } = await import('../lib/firebase');
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          name: name,
          email: email,
          college: college,
          year: year,
          city: city,
          createdAt: serverTimestamp()
        });
        setUser(userCredential.user);
      }
      setSuccessMsg('Account created successfully!');
      setTimeout(() => navigate('/notes'), 1500);
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setErrorMsg('An account with this email already exists.');
      } else if (error.code === 'auth/weak-password') {
        setErrorMsg('Password should be at least 6 characters.');
      } else {
        setErrorMsg(error.message || 'Signup failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      navigate('/notes');
    } catch (err: any) {
      setErrorMsg('Google sign-up failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="glass p-10 rounded-[3rem] border-white/60 shadow-2xl shadow-green-900/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          
          <div className="flex flex-col items-center text-center mb-10 relative">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-green-500/20 mb-6">
              <GraduationCap size={32} />
            </div>
            <h1 className="text-3xl font-black mb-2">Join Notes Hub</h1>
            <p className="text-muted-foreground font-medium">Start your collaborative learning journey</p>
          </div>

          <AnimatePresence mode="wait">
            {successMsg ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <CheckCircle2 size={40} />
                </div>
                <h3 className="text-xl font-black mb-2">Welcome Aboard!</h3>
                <p className="text-muted-foreground mb-8">{successMsg}</p>
                <div className="flex items-center justify-center gap-2 text-green-600 font-bold text-sm">
                  <div className="w-4 h-4 border-2 border-green-600/30 border-t-green-600 rounded-full animate-spin" />
                  Redirecting to dashboard...
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {errorMsg && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold text-center"
                  >
                    {errorMsg}
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5 relative">
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">Full Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={18} />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white border border-border rounded-2xl p-4 pl-12 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">College</label>
                      <div className="relative group">
                        <School className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={18} />
                        <input
                          type="text"
                          required
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          className="w-full bg-white border border-border rounded-2xl p-4 pl-12 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                          placeholder="GITAM University"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">Year</label>
                      <div className="relative group">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={18} />
                        <input
                          type="text"
                          required
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className="w-full bg-white border border-border rounded-2xl p-4 pl-12 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                          placeholder="3rd Year"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">City</label>
                    <div className="relative group">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={18} />
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-white border border-border rounded-2xl p-4 pl-12 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                        placeholder="Visakhapatnam"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={18} />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white border border-border rounded-2xl p-4 pl-12 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                        placeholder="name@university.edu"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest ml-1">Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={18} />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-white border border-border rounded-2xl p-4 pl-12 pr-12 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
                        placeholder="At least 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-green-600 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-green-600 text-white font-black rounded-2xl hover:bg-green-700 transition-all shadow-xl shadow-green-600/20 disabled:opacity-50 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserPlus size={20} />
                        <span>Create Account</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-8 flex flex-col gap-4 relative">
                  <div className="relative flex items-center justify-center py-2">
                    <div className="absolute inset-0 flex items-center px-4">
                      <div className="w-full border-t border-border"></div>
                    </div>
                    <span className="relative bg-[#fafdfb] px-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Or sign up with</span>
                  </div>

                  <button
                    onClick={handleGoogleSignup}
                    className="w-full py-4 bg-white border border-border text-foreground font-bold rounded-2xl hover:bg-gray-50 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-sm"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span>Google</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-10 text-center text-sm font-medium text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 font-bold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

