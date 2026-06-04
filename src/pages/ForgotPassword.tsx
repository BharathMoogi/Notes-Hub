import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle } from 'lucide-react';
import { auth } from '../lib/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await sendPasswordResetEmail(auth, email);
      setSubmitted(true);
    } catch (error: any) {
      console.error('Password reset error:', error);
      if (error.code === 'auth/user-not-found') {
        setErrorMsg('No account found with this email address.');
      } else if (error.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid email address.');
      } else {
        setErrorMsg(error.message || 'Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="glass p-10 rounded-[2rem] w-full max-w-md">
        {submitted ? (
          <div className="text-center">
            <CheckCircle className="w-16 h-16 mx-auto text-green-400 mb-6" />
            <h2 className="text-3xl font-bold mb-3">Check your email</h2>
            <p className="text-muted-foreground mb-8">
              We've sent a password reset link to <span className="text-foreground font-medium">{email}</span>. 
              Check your inbox and follow the instructions.
            </p>
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <KeyRound className="w-16 h-16 mx-auto text-green-600 mb-4" />
              <h2 className="text-3xl font-bold mb-2">Forgot Password?</h2>
              <p className="text-muted-foreground">
                No worries, we'll send you a reset link.
              </p>
            </div>

            {errorMsg && <p className="text-red-500 text-sm mb-4 text-center">{errorMsg}</p>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email address</label>
                <input 
                  type="email" 
                  required 
                  value={email} 
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full bg-background border border-border rounded-xl p-3 outline-none focus:border-green-500 transition-colors" 
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3 mt-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link to="/login" className="text-green-600 hover:underline inline-flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Back to Login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
