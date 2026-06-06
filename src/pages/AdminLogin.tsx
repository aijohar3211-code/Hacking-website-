import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Lock, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { signInWithGoogle } from '../lib/firebase';

export default function AdminLogin() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      if (isAdmin) {
        navigate('/admin');
      }
    }
  }, [user, loading, isAdmin, navigate]);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-[#003366] p-8 text-center text-white">
            <div className="inline-flex p-4 rounded-2xl bg-white/10 mb-4">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">Admin Portal</h1>
            <p className="text-blue-200 text-sm mt-2 font-medium uppercase tracking-widest">Laptop Scheme 2026</p>
          </div>
          
          <div className="p-8">
            <div className="text-center mb-8">
              <p className="text-slate-600 text-sm">
                This area is restricted to authorized personnel. Please sign in with your official account to access the control panel.
              </p>
            </div>

            {user && !isAdmin && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm mb-6">
                Your account ({user.email}) is not authorized to access the admin panel. 
                Please contact the IT department.
              </div>
            )}

            <button
              onClick={handleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 py-3.5 rounded-xl text-slate-700 font-bold hover:bg-slate-50 active:scale-[0.98] transition-all"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              Sign in with Google
            </button>

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <a href="/" className="text-sm font-medium text-blue-600 hover:underline">
                Back to Public Portal
              </a>
            </div>
          </div>
        </div>
        
        <p className="text-center mt-6 text-slate-400 text-xs uppercase tracking-widest font-bold">
          System Secure Environment v2.4
        </p>
      </motion.div>
    </div>
  );
}
