import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signInWithPopup,
  updateProfile,
  GoogleAuthProvider
} from 'firebase/auth';
import { auth, googleProvider, setCachedAccessToken } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Mail, UserPlus, LogIn, AlertCircle, ArrowRight, X, CheckCircle2, User } from 'lucide-react';

interface AuthScreenProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

export default function AuthScreen({ onSuccess, onClose }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setCachedAccessToken(credential.accessToken);
      }
      onSuccess?.();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError('Failed to sign in with Google');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Update profile with display name
        if (displayName) {
          await updateProfile(userCredential.user, { displayName });
        }
        // Send verification email automatically on sign up
        await sendEmailVerification(userCredential.user);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onSuccess?.();
    } catch (err: any) {
      console.error('Auth error:', err.code);
      if (isSignUp) {
        if (err.code === 'auth/email-already-in-use') {
          setError('User already exists. Please sign in');
        } else {
          setError(err.message);
        }
      } else {
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-email') {
          setError('Email or password is incorrect');
        } else {
          setError('Email or password is incorrect');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResetSent(false);

    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (err: any) {
      console.error('Reset error:', err.code);
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address');
      } else {
        setError('Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-[500] flex items-center justify-center p-6 ${onClose ? 'bg-[#3C3633]/60 dark:bg-black/80 backdrop-blur-md' : 'bg-[#F5F2ED] dark:bg-[#1A1A1A]'}`}>
      {!onClose && (
        <div className="absolute inset-0 z-0 opacity-5">
          <div className="grid grid-cols-12 h-full w-full">
             {Array.from({ length: 144 }).map((_, i) => (
               <div key={i} className="border-[0.5px] border-[#3C3633] dark:border-[#F5F2ED]"></div>
             ))}
          </div>
        </div>
      )}

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-2xl relative z-10"
      >
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <div className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="w-16 h-16 bg-[#3C3633] dark:bg-[#000000] rounded-sm flex items-center justify-center mx-auto mb-6 shadow-xl border border-[#A9B388]/20"
          >
             {showResetForm ? <Mail className="w-8 h-8 text-[#A9B388]" /> : <Lock className="w-8 h-8 text-[#A9B388]" />}
          </motion.div>
          <h1 className="text-3xl font-display font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED]">
            {showResetForm ? 'Reset Password' : (isSignUp ? 'Join Veridian' : 'Veridian Hub')}
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mt-2">
            {showResetForm ? 'Credentials Recovery' : 'Architectural Intelligence Portal'}
          </p>
        </div>

        {showResetForm ? (
          <form onSubmit={handleResetPassword} className="space-y-6">
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 group-focus-within:text-[#A9B388] transition-colors" />
              <input 
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-4 bg-[#F5F2ED] dark:bg-[#1A1A1A] border-none outline-none text-sm font-bold text-[#3C3633] dark:text-[#F5F2ED] rounded-sm focus:ring-2 ring-[#A9B388]/20 transition-all"
              />
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3 p-4 bg-red-50 text-red-600 rounded-sm border border-red-100 overflow-hidden"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{error}</span>
                </motion.div>
              )}
              {resetSent && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3 p-4 bg-green-50 text-green-600 rounded-sm border border-green-100 overflow-hidden"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Reset link sent to your email!</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#3C3633] text-[#F5F2ED] font-black uppercase tracking-widest text-xs rounded-sm hover:bg-[#524B47] transition-all shadow-lg flex items-center justify-center gap-3 group disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-[#F5F2ED]/20 border-t-[#F5F2ED] rounded-full animate-spin" />
              ) : (
                <>
                  Send Reset Link
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="text-center">
              <button 
                type="button"
                onClick={() => { setShowResetForm(false); setError(null); setResetSent(false); }}
                className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors"
              >
                Back to Authentication
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                {isSignUp && (
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 group-focus-within:text-[#A9B388] transition-colors" />
                    <input 
                      type="text"
                      placeholder="Full Name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required={isSignUp}
                      className="w-full pl-12 pr-4 py-4 bg-[#F5F2ED] dark:bg-[#1A1A1A] border-none outline-none text-sm font-bold text-[#3C3633] dark:text-[#F5F2ED] rounded-sm focus:ring-2 ring-[#A9B388]/20 transition-all placeholder:text-[#3C3633]/30"
                    />
                  </div>
                )}
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 group-focus-within:text-[#A9B388] transition-colors" />
                  <input 
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-[#F5F2ED] dark:bg-[#1A1A1A] border-none outline-none text-sm font-bold text-[#3C3633] dark:text-[#F5F2ED] rounded-sm focus:ring-2 ring-[#A9B388]/20 transition-all placeholder:text-[#3C3633]/30"
                  />
                </div>
                <div className="relative">
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 group-focus-within:text-[#A9B388] transition-colors" />
                    <input 
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-[#F5F2ED] dark:bg-[#1A1A1A] border-none outline-none text-sm font-bold text-[#3C3633] dark:text-[#F5F2ED] rounded-sm focus:ring-2 ring-[#A9B388]/20 transition-all placeholder:text-[#3C3633]/30"
                    />
                  </div>
                  {!isSignUp && (
                    <div className="flex justify-end mt-2">
                      <button 
                        type="button"
                        onClick={() => setShowResetForm(true)}
                        className="text-[10px] font-black uppercase tracking-widest text-[#A9B388] hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-sm border border-red-100 dark:border-red-900/20 overflow-hidden"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#3C3633] dark:bg-[#000000] text-[#F5F2ED] font-black uppercase tracking-widest text-xs rounded-sm hover:bg-[#524B47] dark:hover:bg-[#1A1A1A] transition-all shadow-lg flex items-center justify-center gap-3 group disabled:opacity-50 border dark:border-[#F5F2ED]/10"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-[#F5F2ED]/20 border-t-[#F5F2ED] rounded-full animate-spin" />
                ) : (
                  <>
                    {isSignUp ? 'Create My Profile' : 'Access Hub'}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5"></div>
              </div>
              <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.2em] text-[#3C3633]/30 dark:text-[#F5F2ED]/30">
                <span className="bg-white dark:bg-[#242424] px-4 italic">Or continue with</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3.5 bg-white dark:bg-transparent border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 text-[#3C3633] dark:text-[#F5F2ED] font-black uppercase tracking-widest text-[10px] rounded-sm hover:bg-[#F5F2ED] dark:hover:bg-white/5 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Google Authentication
            </button>
          </div>
        )}

        <div className="mt-8 pt-8 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5 text-center">
          <p className="text-[10px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">
            {isSignUp ? 'Already registered?' : 'New Architect?'}
            <button 
              onClick={() => { setIsSignUp(!isSignUp); setError(null); setShowResetForm(false); }}
              className="ml-2 text-[#3C3633] dark:text-[#F5F2ED] hover:text-[#A9B388] transition-colors underline underline-offset-4"
            >
              {isSignUp ? 'Sign In Instead' : 'Create Credentials'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
