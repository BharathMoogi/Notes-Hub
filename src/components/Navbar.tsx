import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export function NavBar() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  return (
    <div className="sticky top-4 z-50 mb-8 space-y-4">
      {user && (
        <div className="flex justify-center">
          <div className="text-2xl font-extrabold text-green-700 tracking-tight">
            {user.displayName || (user.email.split('@')[0].charAt(0).toUpperCase() + user.email.split('@')[0].slice(1))}
          </div>
        </div>
      )}
      <nav className="glass rounded-2xl p-4 flex items-center justify-between shadow-lg border border-green-500/10">
        <Link to="/" className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-500">
          Notes Platform
        </Link>
        <div className="flex gap-6 items-center">
          <Link to="/" className="text-sm font-medium hover:text-green-600 transition-colors">Home</Link>
          <Link to="/notes" className="text-sm font-medium hover:text-green-600 transition-colors">Browse</Link>
          {user ? (
            <>
              <Link to="/upload" className="text-sm font-medium hover:text-green-600 transition-colors">Upload</Link>
              <Link to="/my-notes" className="text-sm font-medium hover:text-green-600 transition-colors">My Notes</Link>
              <Link to="/subjects" className="text-sm font-medium hover:text-green-600 transition-colors">Subjects</Link>
              <button onClick={handleLogout} className="text-sm font-bold text-red-500 hover:text-red-400 ml-2 transition-colors">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium hover:text-green-600 transition-colors">Login</Link>
              <Link to="/signup" className="text-sm px-6 py-2 bg-green-600 text-white font-bold hover:bg-green-700 rounded-full transition-all shadow-md shadow-green-600/20">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
