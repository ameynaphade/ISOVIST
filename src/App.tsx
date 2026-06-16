/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { 
  BookOpen, 
  Leaf, 
  Clock, 
  Code,
  BarChart, 
  ChevronRight, 
  X, 
  Check,
  ArrowRight, 
  Search, 
  Download,
  ExternalLink,
  Menu,
  Sun,
  Moon,
  Droplets,
  Wind,
  Layers,
  TrendingDown,
  Map,
  Layout,
  Activity,
  Zap,
  Waves,
  Shield,
  PenTool,
  MapPin,
  Globe,
  Users,
  TrendingUp,
  Cpu,
  Home,
  Calculator,
  FileText,
  CheckCircle,
  Award,
  Circle,
  Lock,
  Filter as FilterIcon,
  Calendar,
  AlertCircle,
  MessageSquare,
  Star,
  Send,
  User as UserIcon,
  BarChart3,
  Video,
  RefreshCw,
  ChevronDown
} from 'lucide-react';
const sustainableArchitectureRender = '/src/assets/images/sustainable_architecture_render_1780286090027.png';
const sustainableEnergySimulation = '/src/assets/images/sustainable_energy_simulation_1780286113892.png';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip, 
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart as RechartsBarChart,
  Bar
} from 'recharts';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  serverTimestamp,
  getDoc,
  updateDoc
} from 'firebase/firestore';
import { MODULES } from './constants';
import { Enrollment, Module, Category } from './types';
import { getRecentModulesIds, addRecentModuleId } from './lib/recentHistory';
import AboutPage from './AboutPage';
import VeridianPage from './VeridianPage';
import EnrollmentForm from './EnrollmentForm';
import FeedbackForm from './FeedbackForm';
import ProfileView from './ProfileView';
import CampusMap3D from './CampusMap3D';
import AuthScreen from './components/AuthScreen';
import ArchitecturalScene from './components/ArchitecturalScene';
import AdminPortal from './components/AdminPortal';
import GlobalAIAssistant from './components/GlobalAIAssistant';
import { 
  generateModuleCertificate, 
  downloadMasterReport, 
  MasterReportData 
} from './lib/reportGenerator';
import { requestCertificate } from './services/certificateService';
import { UserProfile } from './services/adminService';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong.";
      try {
        const errorInfo = JSON.parse(this.state.error.message);
        errorMessage = `Firestore Error: ${errorInfo.operationType} failed at ${errorInfo.path}. ${errorInfo.error}`;
      } catch (e) {
        errorMessage = this.state.error.message || String(this.state.error);
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F2ED] dark:bg-[#1A1A1A] p-6 transition-colors duration-300">
          <div className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-red-500/20 shadow-xl max-w-md w-full text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-6" />
            <h2 className="text-xl font-display font-black uppercase tracking-tight mb-4 text-[#3C3633] dark:text-[#F5F2ED]">System Error</h2>
            <p className="text-sm text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-8 leading-relaxed">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-[#3C3633] dark:bg-[#A9B388] text-[#F5F2ED] dark:text-[#3C3633] text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-[#524B47] dark:hover:bg-[#98a377] transition-all"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const CATEGORIES: Category[] = ['All', 'Design', 'Materials', 'Systems', 'Theory'];

const CATEGORY_TAGLINES: Record<string, string> = {
  'SYNAPSE': 'From Macro-Urbanism to Micro-Detail: A Wholesome Perspective on Architectural Inquiry'
};

const SDG_DATA = [
  { id: 1, title: "No Poverty", color: "#E5243B", driveId: "1ysdZ9k3sl-b-ZrmEl-QQdjv0WURgiem1" },
  { id: 2, title: "Zero Hunger", color: "#DDA63A", driveId: "1URlsSb167WJPTL72vgBXSeygeeF_VBjP" },
  { id: 3, title: "Good Health and Well-being", color: "#4C9F38", driveId: "15LT1JNs2bFwx4caLMmy-apAqf3fvfWyl" },
  { id: 4, title: "Quality Education", color: "#C5192D", driveId: "1Pq3Lc2GBR-iFzr7yIrO1ig1nW-s8aoy-" },
  { id: 5, title: "Gender Equality", color: "#FF3A21", driveId: "1oPdpnyC2WhoKka31YuVR5CDLZkPul5mG" },
  { id: 6, title: "Clean Water and Sanitation", color: "#26BDE2", driveId: "1_ndupgSrrpS117_4nK5x3x9-Vi4U9qh6" },
  { id: 7, title: "Affordable and Clean Energy", color: "#FCC30B", driveId: "1AePjOkNGSwRTmfumQSZFtpeovznSEKqi" },
  { id: 8, title: "Decent Work and Economic Growth", color: "#A21942", driveId: "1mzuaqmH4cWC6F_OUJxaN2HLe6RLyuZW4" },
  { id: 9, title: "Industry, Innovation and Infrastructure", color: "#FD6925", driveId: "1rC8hq4P7DgV_Z7nxnF_ndQhAHRJukZZt" },
  { id: 10, title: "Reduced Inequality", color: "#DD1367", driveId: "1dy57iQEV9VqBPgdAKYSjAmnhhDIOltk4" },
  { id: 11, title: "Sustainable Cities and Communities", color: "#FD9D24", driveId: "19Vvn1EqUqTviDKF4RHVVOgWhTUJSncIP" },
  { id: 12, title: "Responsible Consumption and Production", color: "#BF8B2E", driveId: "17SP-AwkPFXe-W6PohYH8qcvUGw_-U2QA" },
  { id: 13, title: "Climate Action", color: "#3F7E44", driveId: "1bMlYH-qkZPBMZ-Q344iTmhLI6dj0gOhF" },
  { id: 14, title: "Life Below Water", color: "#0A97D9", driveId: "1MemhzqlA4Rlz2uDPiqqjr8qUrEgSYOqW" },
  { id: 15, title: "Life on Land", color: "#56C02B", driveId: "162O62_Rw00IMtTnh5gI_umXgMEBKYedI" },
  { id: 16, title: "Peace, Justice and Strong Institutions", color: "#00689D", driveId: "1hrKP_q6ZAJgowQdfRoC-RbojV5WDCzuV" },
  { id: 17, title: "Partnerships for the Goals", color: "#19486A", driveId: "1-8M42CWuIs6y0y96CVMFjD2f8WBGwepe" }
];

const getSDGIcon = (id: number) => {
  const sdg = SDG_DATA.find(s => s.id === id);
  if (sdg?.driveId) {
    return `https://lh3.googleusercontent.com/d/${sdg.driveId}`;
  }
  return `https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-SDG-Icons-${id.toString().padStart(2, '0')}.png`;
};

const IconMap: Record<string, any> = {
  Droplets,
  TrendingDown,
  Map,
  Activity,
  Filter: FilterIcon,
  Layers,
  Layout,
  Zap,
  Waves,
  Shield,
  PenTool,
  Calculator,
  FileText,
  CheckCircle,
  Award,
  BookOpen,
  Leaf,
  Sun,
  Wind,
  Video,
  Globe,
  Users,
  TrendingUp,
  Cpu,
  Home,
  Search
};

const ScoreTrendChart = ({ data }: { data: { name: string, score: number }[] }) => {
  if (data.length === 0) return null;

  return (
    <div className="h-32 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#ffffff60" 
            fontSize={8} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            hide 
            domain={[0, 100]} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#3C3633', border: 'none', borderRadius: '4px', fontSize: '10px' }}
            itemStyle={{ color: '#A9B388' }}
          />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="#A9B388" 
            strokeWidth={2} 
            dot={{ fill: '#A9B388', r: 3 }}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const CircularProgressSmall = ({ progress }: { progress: number }) => {
  const radius = 12;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-6 h-6 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="2"
          fill="transparent"
          className="text-[#3C3633]/5"
        />
        <motion.circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="2"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-[#A9B388]"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[6px] font-black">{progress}%</span>
      </div>
    </div>
  );
};

const CircularProgress = ({ progress }: { progress: number }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          className="text-white/10"
        />
        <motion.circle
          cx="48"
          cy="48"
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-[#A9B388]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-black">{progress}%</span>
        <span className="text-[7px] font-bold uppercase tracking-widest opacity-50">Done</span>
      </div>
    </div>
  );
};

const CustomModal = ({ 
  isOpen, 
  onClose, 
  title, 
  message, 
  confirmLabel = "Confirm", 
  cancelLabel = "Cancel", 
  onConfirm,
  type = 'confirm',
  inputValue = '',
  onInputChange
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  message: string; 
  confirmLabel?: string; 
  cancelLabel?: string; 
  onConfirm: () => void;
  type?: 'confirm' | 'prompt' | 'alert';
  inputValue?: string;
  onInputChange?: (val: string) => void;
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="relative bg-[#F5F2ED] p-10 rounded-sm max-w-md w-full shadow-2xl border border-[#3C3633]/5"
          >
            <div className="w-12 h-12 bg-[#3C3633]/5 rounded-sm flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-6 h-6 text-[#3C3633]/40" />
            </div>
            <h3 className="text-lg font-display font-black tracking-tight text-[#3C3633] text-center mb-2 uppercase">{title}</h3>
            <p className="text-[#3C3633]/60 text-center mb-8 text-xs leading-relaxed font-medium">
              {message}
            </p>
            
            {type === 'prompt' && (
              <input 
                type="text"
                value={inputValue}
                onChange={(e) => onInputChange?.(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-[#3C3633]/10 rounded-sm mb-8 outline-none focus:border-[#A9B388] font-bold text-sm"
                autoFocus
              />
            )}

            <div className={`flex gap-3 ${type === 'alert' ? 'justify-center' : ''}`}>
              {type !== 'alert' && (
                <button 
                  onClick={onClose}
                  className="flex-1 px-6 py-3 border border-[#3C3633]/10 text-[#3C3633]/40 text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-[#E8DED1] transition-all"
                >
                  {cancelLabel}
                </button>
              )}
              <button 
                onClick={onConfirm}
                className={`${type === 'alert' ? 'px-12' : 'flex-1'} px-6 py-3 bg-[#3C3633] text-[#F5F2ED] text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-[#524B47] transition-all shadow-lg`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  const [fullscreenResource, setFullscreenResource] = useState<{ url: string; title: string; type: 'video' | 'pdf' } | null>(null);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [selectedLevel, setSelectedLevel] = useState<'Under Graduate' | 'Post Graduate' | 'Climate Zone Basics' | 'SYNAPSE' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [currentView, setCurrentView] = useState<'home' | 'about' | 'profile' | 'veridian' | 'admin'>('home');
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [studyHours, setStudyHours] = useState(6);
  const [careerInterest, setCareerInterest] = useState<'HVAC' | 'Passive' | 'Audit' | 'Material'>('HVAC');
  const [scrolled, setScrolled] = useState(false);
  const [hoveredModuleId, setHoveredModuleId] = useState<string | null>(null);
  const modulesRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved as 'light' | 'dark';
      return 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const [showAuthModal, setShowAuthModal] = useState(false);

  const protectedAction = (action: () => void) => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      action();
    }
  };

  const getDriveEmbedUrl = (url: string) => {
    if (!url) return '';
    let embedUrl = url;
    if (embedUrl.includes('drive.google.com')) {
      embedUrl = embedUrl.split('?')[0];
      if (embedUrl.endsWith('/view')) {
        embedUrl = embedUrl.substring(0, embedUrl.length - 5) + '/preview';
      } else if (!embedUrl.endsWith('/preview')) {
        embedUrl = embedUrl + '/preview';
      }
    }
    return embedUrl;
  };

  const { scrollY } = useScroll();
  const heroY = 0;
  const heroOpacity = 1;

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [completedSessions, setCompletedSessions] = useState<Record<string, boolean>>({});
  const [assessmentMarks, setAssessmentMarks] = useState<Record<string, number>>({});
  const [openedResources, setOpenedResources] = useState<Record<string, boolean>>({});
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const lastScrollTopModal = useRef(0);

  useEffect(() => {
    if (!selectedModule) {
      setIsSidebarVisible(true);
      lastScrollTopModal.current = 0;
      return;
    }

    const handleScroll = () => {
      if (!modalContentRef.current) return;
      const st = modalContentRef.current.scrollTop;
      
      // Threshold to avoid jitter
      if (Math.abs(st - lastScrollTopModal.current) < 10) return;

      if (st > lastScrollTopModal.current && st > 100) {
        setIsSidebarVisible(false);
      } else {
        setIsSidebarVisible(true);
      }
      lastScrollTopModal.current = st <= 0 ? 0 : st;
    };

    const container = modalContentRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [selectedModule]);

  // Auth Listener
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Sync user profile to Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        // Use a more robust sync that handles initial creation
        const syncUser = async () => {
          try {
            let profileData: UserProfile | null = null;
            try {
              const userSnap = await getDoc(userRef);
              if (!userSnap.exists()) {
                // Initial creation
                const initialProfile = {
                  uid: firebaseUser.uid,
                  name: firebaseUser.displayName || 'Scholar',
                  email: firebaseUser.email || '',
                  photoURL: firebaseUser.photoURL || undefined,
                  role: (firebaseUser.email === 'avn@bvcoa.in' ? 'admin' : 'user') as 'admin' | 'user',
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                };
                await setDoc(userRef, initialProfile);
                profileData = {
                  ...initialProfile,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                };
              } else {
                // Update existing - only update name if we have a new one from auth
                const updateData: any = {
                  photoURL: firebaseUser.photoURL,
                  updatedAt: serverTimestamp(),
                };
                if (firebaseUser.displayName) {
                  updateData.name = firebaseUser.displayName;
                }
                await updateDoc(userRef, updateData);
                profileData = userSnap.data() as UserProfile;
              }
            } catch (innerErr: any) {
              if (innerErr?.message?.includes('offline') || innerErr?.message?.includes('network') || !window.navigator.onLine) {
                console.warn("Firestore offline during login sync. Using memory/local session fallback.");
                profileData = {
                  uid: firebaseUser.uid,
                  name: firebaseUser.displayName || 'Veridian Scholar',
                  email: firebaseUser.email || '',
                  photoURL: firebaseUser.photoURL || undefined,
                  role: firebaseUser.email === 'avn@bvcoa.in' ? 'admin' : 'user',
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                };
              } else {
                throw innerErr;
              }
            }

            if (profileData) {
              setUser(profileData);
              setIsAdmin(profileData.role === 'admin' || profileData.email === 'avn@bvcoa.in');
            }

            // Real-time listener for user profile updates
            if (unsubProfile) unsubProfile();
            unsubProfile = onSnapshot(userRef, (snap) => {
              if (snap.exists()) {
                const updatedProfile = snap.data() as UserProfile;
                setUser(updatedProfile);
                setIsAdmin(updatedProfile.role === 'admin' || updatedProfile.email === 'avn@bvcoa.in');
              }
            }, (err) => {
              console.warn("Profile snapshot update ignored due to offline/permissions:", err?.message || err);
            });
          } catch (err: any) {
            console.error("User sync error:", err?.message || err);
          }
        };
        
        syncUser();
      } else {
        if (unsubProfile) {
          unsubProfile();
          unsubProfile = null;
        }
        setUser(null);
        setIsAdmin(false);
        setEnrollments([]);
        setCompletedSessions({});
        setAssessmentMarks({});
        setOpenedResources({});
        if (['profile', 'veridian', 'admin'].includes(currentView)) setCurrentView('home');
      }
      setIsAuthReady(true);
    });

    return () => {
      unsubscribeAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  // Heartbeat Effect
  useEffect(() => {
    if (!user || !user.uid) return;

    const interval = setInterval(async () => {
      const userRef = doc(db, 'users', user.uid);
      try {
        await updateDoc(userRef, {
          lastActive: serverTimestamp(),
          currentModule: currentView === 'home' && selectedModule ? selectedModule.title : 
                         currentView === 'veridian' ? 'HYDRODESIGN PRO' : 
                         currentView !== 'home' ? currentView.toUpperCase() : 'BROWZING',
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        // Silent heartbeat fail
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [user?.uid, currentView, selectedModule]);

  // Firestore Sync
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const enrollmentsRef = collection(db, 'users', user.uid, 'enrollments');
    const unsubscribe = onSnapshot(enrollmentsRef, (snapshot) => {
      const newEnrollments: Enrollment[] = [];
      const newCompletedSessions: Record<string, boolean> = {};
      const newOpenedResources: Record<string, boolean> = {};
      const newAssessmentMarks: Record<string, number> = {};

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        newEnrollments.push({
          moduleId: data.moduleId,
          enrolledAt: data.enrolledAt?.toDate?.()?.toISOString() || data.enrolledAt,
          studentDetails: data.studentDetails,
          enrollmentId: data.enrollmentId
        });

        if (data.completedSessions) {
          data.completedSessions.forEach((sId: string) => {
            newCompletedSessions[sId] = true;
          });
        }

        if (data.openedResources) {
          data.openedResources.forEach((rKey: string) => {
            newOpenedResources[rKey] = true;
          });
        }

        // Sync scores from SLM Sheet (simulated via Firestore assessmentMarks object)
        if (data.assessmentMarks) {
          Object.entries(data.assessmentMarks).forEach(([sId, mark]) => {
            newAssessmentMarks[sId] = mark as number;
          });
        }
      });

      setEnrollments(newEnrollments);
      setCompletedSessions(newCompletedSessions);
      setOpenedResources(newOpenedResources);
      setAssessmentMarks(newAssessmentMarks);
    }, (err) => {
      console.warn("Enrollments snapshot error ignored due to offline/permissions:", err?.message || err);
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    type?: 'confirm' | 'prompt' | 'alert';
    inputValue?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = () => {
    setShowAuthModal(true);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        const emailEl = document.getElementById('service-account-email');
        const sheetEl = document.getElementById('sheet-id');
        if (emailEl) emailEl.textContent = data.googleClientEmail;
        if (sheetEl) sheetEl.textContent = data.sheetId;
      })
      .catch(() => {});
  }, []);

  const handleEnroll = async (details: { 
    name: string; 
    mobile: string; 
    email: string;
    yearOfStudy: string;
    instituteName: string;
  }) => {
    if (!selectedModule) {
      throw new Error('No module selected');
    }
    
    // Filter out expired enrollments for the limit check
    const activeEnrollments = enrollments.filter(e => !isExpired(e));
    
    // Rule 1: Max 10 active modules
    if (activeEnrollments.length >= 10 && !getEnrollment(selectedModule.id)) {
      throw new Error("You can only have a maximum of 10 active module enrollments at a time.");
    }

    // Generate Enrollment ID: (Level Prefix)(Year)(Module Initials)(Serial)
    const levelPrefix = selectedModule.level === 'Post Graduate' ? 'M' : 'B';
    const year = new Date().getFullYear();
    const moduleInitials = selectedModule.title
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 4)
      .toUpperCase();
    const serial = (activeEnrollments.length + 1).toString().padStart(3, '0');
    const enrollmentId = `${levelPrefix}${year}${moduleInitials}${serial}`;

    const newEnrollment: Enrollment = {
      moduleId: selectedModule.id,
      enrolledAt: new Date().toISOString(),
      studentDetails: details,
      enrollmentId
    };

    if (user) {
      const enrollmentRef = doc(db, 'users', user.uid, 'enrollments', selectedModule.id);
      await setDoc(enrollmentRef, {
        ...newEnrollment,
        enrolledAt: serverTimestamp(),
        completedSessions: [],
        openedResources: [],
        assessmentMark: 0
      }).catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/enrollments/${selectedModule.id}`));
    } else {
      setEnrollments(prev => {
        const filtered = prev.filter(e => e.moduleId !== selectedModule.id);
        return [...filtered, newEnrollment];
      });
    }

    setShowEnrollForm(false);

    // Send to Google Sheets
    try {
      await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...details,
          moduleTitle: selectedModule.title,
          enrolledAt: newEnrollment.enrolledAt,
          enrollmentId
        }),
      });
    } catch (err) {
      console.error('Failed to sync with Google Sheets:', err);
    }
  };

  const handleFeedbackSubmit = async (feedback: { 
    contentQuality: number; 
    learningInterface: number; 
    assessmentStyle: number; 
    userInterface: number; 
    comment: string 
  }) => {
    if (!selectedModule) return;
    
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...feedback,
          moduleTitle: selectedModule.title,
          userEmail: user?.email,
          userName: user?.name
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Feedback submission failed');
      }

      // Track feedback completion to unlock certificate
      setCompletedSessions(prev => ({ ...prev, [`feedback-${selectedModule.id}`]: true }));
      
      setModalConfig({
        isOpen: true,
        type: 'alert',
        title: 'Thank You!',
        message: 'Your feedback has been submitted successfully. You can now apply for your certificate through the "Get Certified" section.',
        onConfirm: closeModal
      });
      
      setShowFeedbackForm(false);
    } catch (error: any) {
      console.error('Feedback error:', error);
      throw error;
    }
  };

  const handleApplyCertificate = async (moduleId: string, moduleTitle: string) => {
    if (!user) return;
    try {
      await requestCertificate({
        userId: user.uid,
        userName: user.name || 'Anonymous',
        userEmail: user.email,
        moduleId,
        moduleTitle
      });
      
      // Update enrollment status locally/firestore
      const enrollmentRef = doc(db, 'users', user.uid, 'enrollments', moduleId);
      await updateDoc(enrollmentRef, {
        certificateStatus: 'pending'
      });

      setModalConfig({
        isOpen: true,
        title: "Request Submitted",
        message: `Your certificate request for ${moduleTitle} has been submitted for approval.`,
        confirmLabel: "Perfect",
        onConfirm: closeModal
      });
    } catch (err: any) {
      setModalConfig({
        isOpen: true,
        title: "Request Failed",
        message: err.message || "Failed to submit request.",
        confirmLabel: "Close",
        onConfirm: closeModal
      });
    }
  };

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearSuccess, setShowClearSuccess] = useState(false);

  const handleClearAllData = () => {
    setShowClearConfirm(true);
  };

  const confirmClearData = () => {
    setEnrollments([]);
    setCompletedSessions({});
    setOpenedResources({});
    localStorage.removeItem('enrollments');
    localStorage.removeItem('completedSessions');
    localStorage.removeItem('openedResources');
    setShowClearConfirm(false);
    setShowClearSuccess(true);
  };

  const getEnrollment = (moduleId: string) => {
    return enrollments.find(e => e.moduleId === moduleId);
  };

  const isExpired = (enrollment: Enrollment) => {
    const enrolledAt = new Date(enrollment.enrolledAt).getTime();
    const now = new Date().getTime();
    const fourWeeksInMs = 4 * 7 * 24 * 60 * 60 * 1000;
    return now - enrolledAt > fourWeeksInMs;
  };

  const getTimeRemaining = (enrollment: Enrollment) => {
    const enrolledAt = new Date(enrollment.enrolledAt).getTime();
    const now = new Date().getTime();
    const fourWeeksInMs = 4 * 7 * 24 * 60 * 60 * 1000;
    const remainingMs = fourWeeksInMs - (now - enrolledAt);
    
    if (remainingMs <= 0) return "Expired";
    
    const days = Math.floor(remainingMs / (24 * 60 * 60 * 1000));
    const weeks = Math.floor(days / 7);
    const remainingDays = days % 7;
    
    if (weeks > 0) return `${weeks}w ${remainingDays}d remaining`;
    return `${days} days remaining`;
  };

  const toggleSession = async (sessionId: string, module: Module) => {
    const session = module.sessions?.find(s => s.id === sessionId);
    if (session?.resources && session.resources.length > 0) {
      const allOpened = session.resources.every(res => openedResources[`${sessionId}-${res.name}`]);
      if (!allOpened) return;
    }

    const isCompleted = !completedSessions[sessionId];

    if (user) {
      const enrollmentRef = doc(db, 'users', user.uid, 'enrollments', module.id);
      const currentCompleted = Object.keys(completedSessions).filter(id => {
        // Only keep sessions belonging to this module
        return module.sessions?.some(s => s.id === id) && id !== sessionId;
      });
      
      if (isCompleted) {
        currentCompleted.push(sessionId);
      }

      await updateDoc(enrollmentRef, {
        completedSessions: currentCompleted
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/enrollments/${module.id}`));
    } else {
      setCompletedSessions(prev => ({
        ...prev,
        [sessionId]: isCompleted
      }));
    }
  };

  const markResourceOpened = async (sessionId: string, resourceName: string, moduleId?: string) => {
    const resourceKey = `${sessionId}-${resourceName}`;
    
    if (user && moduleId) {
      const enrollmentRef = doc(db, 'users', user.uid, 'enrollments', moduleId);
      const currentOpened = Object.keys(openedResources).filter(key => {
        // This is a bit tricky since we don't easily know which module a resource belongs to without more context
        // But we can just add it to the list
        return key !== resourceKey;
      });
      currentOpened.push(resourceKey);

      await updateDoc(enrollmentRef, {
        openedResources: currentOpened
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/enrollments/${moduleId}`));
    } else {
      setOpenedResources(prev => ({
        ...prev,
        [resourceKey]: true
      }));
    }
  };

  const generateCertificate = (module: Module) => {
    const enrollment = getEnrollment(module.id);
    if (!enrollment) return;

    const studentName = user?.name || enrollment.studentDetails.name || "Student";
    const enrollmentId = enrollment.enrollmentId || "N/A";
    const date = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    generateModuleCertificate({
      userName: studentName,
      enrollmentId: enrollmentId,
      moduleTitle: module.title,
      date: date
    });
  };

  useEffect(() => {
    // Check for newly completed modules
    MODULES.forEach(module => {
      const progress = getModuleProgress(module);
      if (progress === 100) {
        const key = `cert_prompt_${module.id}_${user?.email || 'guest'}`;
        if (!localStorage.getItem(key)) {
          setTimeout(() => {
            setModalConfig({
              isOpen: true,
              title: "Module Completed!",
              message: `Congratulations! You've completed "${module.title}". Would you like to apply for your certificate now?`,
              confirmLabel: "Apply Now",
              cancelLabel: "Later",
              onConfirm: () => {
                handleApplyCertificate(module.id, module.title);
                closeModal();
              }
            });
            localStorage.setItem(key, 'true');
          }, 1000);
        }
      }
    });
  }, [completedSessions, user]);

  const isSessionToggleable = (sessionId: string, module: Module) => {
    const session = module.sessions?.find(s => s.id === sessionId);
    if (!session) return false;

    // Check if previous session is completed (Sequential Unlocking)
    const sessionIndex = module.sessions?.findIndex(s => s.id === sessionId) ?? -1;
    if (sessionIndex > 0) {
      const prevSessionId = module.sessions![sessionIndex - 1].id;
      if (!completedSessions[prevSessionId]) return false;
    }

    if (!session.resources || session.resources.length === 0) {
      if (session.videoUrl && !openedResources[`${sessionId}-Video Presentation`]) return false;
      return true;
    }
    
    const allResourcesOpened = session.resources.every(res => openedResources[`${sessionId}-${res.name}`]);
    const videoOpened = !session.videoUrl || openedResources[`${sessionId}-Video Presentation`];
    
    return allResourcesOpened && videoOpened;
  };

  const getModuleProgress = (module: Module) => {
    if (!module.sessions || module.sessions.length === 0) return 0;
    const completedCount = module.sessions.filter(s => completedSessions[s.id]).length;
    return Math.round((completedCount / module.sessions.length) * 100);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const filteredModules = useMemo(() => {
    return MODULES.filter(m => {
      const matchesLevel = (m.level || 'Under Graduate') === selectedLevel;
      const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
      const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           m.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesLevel && matchesCategory && matchesSearch;
    });
  }, [selectedLevel, selectedCategory, searchQuery]);

  const handleDownloadMasterReport = async () => {
    if (!user) return;
    
    try {
      const { fetchCalculationResults } = await import('./services/calculationService');
      const resultsData = await fetchCalculationResults(user.uid);

      const masterReportData: MasterReportData = {
        projectName: "Academic Sustainability Analysis",
        userName: user.name,
        userId: user.email,
        session: "Spring 2026",
        date: new Date().toLocaleDateString(),
        executiveSummary: "This master report summarizes the technical calculations performed across multiple architectural modules. It provides a comprehensive view of the design efficiency and sustainability metrics achieved through the ISOVIST learning platform.",
        overallEfficiency: resultsData.length > 0 
          ? Math.round(resultsData.reduce((acc, r) => acc + (r.efficiency || 0), 0) / resultsData.length)
          : 0,
        modules: resultsData.map(r => ({
          title: r.calculatorName,
          efficiency: r.efficiency,
          inputs: r.inputs || [],
          results: r.results || []
        })),
        conclusions: "The calculations indicate a strong alignment with sustainable architecture principles. Future iterations should focus on optimizing the integration between individual systems for enhanced overall performance."
      };

      if (resultsData.length === 0) {
        setModalConfig({
          isOpen: true,
          title: "No Calculation Data",
          message: "You haven't saved any calculation results yet. Please use the calculation tools in the 'Veridian' or 'Modules' section and download their technical reports to save them to your master report.",
          confirmLabel: "Understood",
          cancelLabel: "",
          onConfirm: closeModal
        });
        return;
      }

      await downloadMasterReport(masterReportData);
    } catch (error) {
      console.error("Master Report failed:", error);
    }
  };

  return (
    <ErrorBoundary>
      {!isAuthReady ? (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F2ED]">
          <div className="w-12 h-12 border-4 border-[#3C3633]/10 border-t-[#A9B388] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="min-h-screen flex flex-col arch-grid selection:bg-slate-200 selection:text-slate-900 relative">
        <div className="cinematic-bg">
          <video 
            autoPlay 
            muted 
            loop 
            playsInline
            className="w-full h-full object-cover"
          >
            <source src="https://drive.google.com/uc?id=1Ho_f2ZSwiIdA0uU89dcEiZu5BSRM4954" type="video/mp4" />
          </video>
        </div>
        <ArchitecturalScene />
      
      {/* Decorative Elements */}
      <div className="subtle-blob top-[-10%] left-[-10%] animate-pulse-soft" />
      <div className="subtle-blob bottom-[-10%] right-[-10%] animate-pulse-soft" style={{ animationDelay: '2s' }} />

      {/* 3D Campus Map Overlay */}
      <AnimatePresence>
        {isMapOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200]"
          >
            <CampusMap3D 
              modules={MODULES}
              onSelectModule={(module) => {
                protectedAction(() => {
                  setSelectedModule(module);
                  setIsMapOpen(false);
                  addRecentModuleId(module.id);
                });
              }}
              onClose={() => setIsMapOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-1000 ${scrolled ? 'glass py-2 shadow-sm' : 'bg-transparent py-8'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ opacity: 0.8 }}
            className="flex items-center gap-4 cursor-pointer" 
            onClick={() => { setCurrentView('home'); setSelectedModule(null); setSelectedLevel(null); }}
          >
            <div className="w-24 h-24 flex items-center justify-center">
              <img 
                src="https://drive.google.com/thumbnail?id=1kykn5cQb95c9xqxXzAuj4kBC1g3vtD-X&sz=w1000" 
                alt="ISOVIST Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-4xl md:text-5xl font-display font-black tracking-tighter uppercase leading-[0.85] text-[#3C3633] dark:text-[#F5F2ED]">
                ISO<span className="text-[#A9B388]">VIST</span>
              </span>
              <span className="text-[9px] font-display font-bold uppercase tracking-[0.5em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mt-1">Self Learning Platform</span>
            </div>
          </motion.div>
          
          <div className="hidden md:flex items-center gap-10 text-[11px] font-display font-black uppercase tracking-[0.2em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40">
            {/* Library Menu Item with Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setLibraryOpen(true)}
              onMouseLeave={() => setLibraryOpen(false)}
            >
              <button 
                onClick={() => { 
                  setCurrentView('home'); 
                  setSelectedModule(null); 
                  setLibraryOpen(prev => !prev);
                }}
                className={`hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors relative py-2 flex items-center gap-1.5 focus:outline-none ${currentView === 'home' ? 'text-[#3C3633] dark:text-[#F5F2ED]' : ''}`}
                aria-haspopup="true"
                aria-expanded={libraryOpen}
              >
                <span>Library</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-350 ${libraryOpen ? 'rotate-180 text-[#A9B388]' : ''}`} />
                {currentView === 'home' && (
                  <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#A9B388]" />
                )}
              </button>

              <AnimatePresence>
                {libraryOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 mt-2 w-72 bg-[#FAF9F6] dark:bg-[#1C1C1C] border border-[#3C3633]/15 dark:border-[#F5F2ED]/10 rounded-sm shadow-[0_15px_35px_rgba(0,0,0,0.15)] py-2 z-[100] backdrop-blur-md"
                  >
                    {[
                      { label: 'Under Graduate', level: 'Under Graduate', desc: 'Syllabus and design tools for undergraduate studies' },
                      { label: 'Post Graduation', level: 'Post Graduate', desc: 'Advanced topics and master modules' },
                      { label: 'Climate Zones of India', level: 'Climate Zone Basics', desc: 'Region-specific climatic design techniques' },
                      { label: 'Synapse-Thesis', level: 'SYNAPSE', desc: 'Thesis framework and synoptic structures' }
                    ].map((subItem) => (
                      <button
                        key={subItem.label}
                        id={`library-dropdown-${subItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                        onClick={() => {
                          setCurrentView('home');
                          setSelectedModule(null);
                          setSelectedLevel(subItem.level as any);
                          setLibraryOpen(false);
                          setTimeout(() => {
                            modulesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 150);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#A9B388]/10 dark:hover:bg-[#A9B388]/10 transition-all flex flex-col group/item`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`text-[10px] font-black uppercase tracking-wider transition-colors ${
                            selectedLevel === subItem.level && currentView === 'home'
                              ? 'text-[#A9B388]'
                              : 'text-[#3C3633] dark:text-[#F5F2ED]'
                          }`}>
                            {subItem.label}
                          </span>
                          {selectedLevel === subItem.level && currentView === 'home' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A9B388] shadow-[0_0_8px_#A9B388]" />
                          )}
                        </div>
                        <span className="text-[8px] text-[#3C3633]/40 dark:text-[#F5F2ED]/30 group-hover/item:text-[#3C3633]/60 dark:group-hover/item:text-[#F5F2ED]/50 transition-colors mt-0.5 font-medium leading-normal normal-case">
                          {subItem.desc}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* About Menu Item */}
            <motion.button 
              id="nav-about-button"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => { 
                setCurrentView('about'); 
                setSelectedModule(null); 
              }} 
              className={`hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors relative py-2 ${currentView === 'about' ? 'text-[#3C3633] dark:text-[#F5F2ED]' : ''}`}
            >
              <span>About</span>
              {currentView === 'about' && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#A9B388]" />}
            </motion.button>

            {/* Veridian Menu Item */}
            <motion.button 
              id="nav-veridian-button"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => { 
                protectedAction(() => {
                  setCurrentView('veridian');
                  setSelectedModule(null);
                });
              }} 
              className={`hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors relative py-2 ${currentView === 'veridian' ? 'text-[#3C3633] dark:text-[#F5F2ED]' : ''}`}
            >
              <span>Veridian</span>
              {currentView === 'veridian' && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#A9B388]" />}
            </motion.button>
            
            {isAdmin && (
              <motion.button 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => { setCurrentView('admin'); setSelectedModule(null); }}
                className={`flex items-center gap-1 py-1 px-3 border border-red-600/20 rounded-sm text-red-600 font-black hover:bg-red-600 hover:text-white transition-all ${currentView === 'admin' ? 'bg-red-600 text-white' : ''}`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </motion.button>
            )}

            {/* Theme Toggle */}
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center bg-[#F5F2ED] dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm shadow-sm text-[#3C3633] dark:text-[#F5F2ED] hover:border-[#A9B388] transition-all"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </motion.button>
            
            {user ? (
              <div className="flex items-center gap-4">
                <motion.button 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => protectedAction(() => { setCurrentView('profile'); setSelectedModule(null); })}
                  className={`relative w-12 h-12 flex items-center justify-center bg-[#141414] rounded-sm border transition-all overflow-hidden group ${currentView === 'profile' ? 'border-[#A9B388] shadow-[0_0_20px_rgba(169,179,136,0.3)]' : 'border-[#A9B388]/20 shadow-[0_5px_15px_rgba(0,0,0,0.3)] hover:border-[#A9B388]/60'}`}
                  title="My Profile"
                >
                  {/* Dynamic Scanner Background */}
                  <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <motion.div 
                      animate={{ y: ["0%", "100%", "0%"] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      className="w-full h-0.5 bg-[#A9B388] shadow-[0_0_10px_#A9B388]"
                    />
                  </div>
                  
                  <div className="relative z-10">
                    <UserIcon className={`w-5 h-5 transition-colors ${currentView === 'profile' ? 'text-[#A9B388]' : 'text-[#A9B388]/40 group-hover:text-[#A9B388]'}`} />
                  </div>

                  {/* Tech Accuracy Corners */}
                  <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-[#A9B388]/40" />
                  <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-[#A9B388]/40" />
                  
                  {currentView === 'profile' && (
                    <motion.div 
                      layoutId="active-indicator"
                      className="absolute inset-0 border border-[#A9B388] opacity-50"
                      animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </motion.button>
                <button 
                  onClick={handleLogout}
                  className="text-[#3C3633]/30 dark:text-[#F5F2ED]/30 hover:text-red-500 transition-colors font-black text-[8px] uppercase tracking-widest pl-2"
                >
                  Exit
                </button>
              </div>
            ) : (
              <motion.button 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogin}
                className="relative w-12 h-12 flex items-center justify-center bg-[#141414] rounded-sm border border-[#A9B388]/30 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all group"
                title="Join Platform"
              >
                {/* Dynamic Energy Core */}
                <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    className="w-8 h-8 rounded-full border border-dashed border-[#A9B388]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#A9B388]/0 via-[#A9B388]/5 to-[#A9B388]/0" />
                </div>
                
                {/* Status Indicator */}
                <div className="relative flex items-center justify-center z-10">
                  <div className="absolute inset-0 bg-[#A9B388] rounded-full animate-ping opacity-20 group-hover:opacity-40" />
                  <div className="w-4 h-4 rounded-full border border-[#A9B388]/40 flex items-center justify-center relative bg-[#141414] group-hover:border-[#A9B388]">
                    <div className="w-1.5 h-1.5 bg-[#A9B388] rounded-full shadow-[0_0_15px_#A9B388] animate-pulse" />
                  </div>
                </div>

                {/* Tech Frame Crosshairs */}
                <div className="absolute top-1 left-1 w-1 h-1 border-t border-l border-[#A9B388]/50" />
                <div className="absolute top-1 right-1 w-1 h-1 border-t border-r border-[#A9B388]/50" />
                <div className="absolute bottom-1 left-1 w-1 h-1 border-b border-l border-[#A9B388]/50" />
                <div className="absolute bottom-1 right-1 w-1 h-1 border-b border-r border-[#A9B388]/50" />
                
                {/* ID Tag Label (Minimal Overlay) */}
                <div className="absolute inset-x-0 bottom-1 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[6px] font-black uppercase tracking-tighter text-[#A9B388]">CONNECT</span>
                </div>
              </motion.button>
            )}
          </div>
          
          <button className="md:hidden text-[#3C3633] dark:text-[#F5F2ED]" onClick={() => setShowMobileMenu(!showMobileMenu)}>
            {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#FAF9F6] dark:bg-[#1A1A1A] border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5 overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-6 text-sm font-bold uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">
                <button 
                  onClick={() => { 
                    setCurrentView('home'); 
                    setSelectedModule(null); 
                    setSelectedLevel('Under Graduate');
                    setShowMobileMenu(false); 
                  }} 
                  className={`text-left hover:opacity-60 transition-opacity ${currentView === 'home' ? 'text-[#A9B388]' : ''}`}
                >
                  Modules
                </button>
                <button 
                  onClick={() => { 
                    setCurrentView('about'); 
                    setSelectedModule(null); 
                    setShowMobileMenu(false); 
                  }} 
                  className={`text-left hover:opacity-60 transition-opacity ${currentView === 'about' ? 'text-[#A9B388]' : ''}`}
                >
                  About
                </button>
                <button 
                  onClick={() => { 
                    protectedAction(() => {
                      setCurrentView('veridian'); 
                      setSelectedModule(null); 
                      setShowMobileMenu(false); 
                    });
                  }} 
                  className={`text-left hover:opacity-60 transition-opacity ${currentView === 'veridian' ? 'text-[#A9B388]' : ''}`}
                >
                  Veridian
                </button>

                <div className="flex items-center justify-between pt-4 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Appearance</span>
                  <button 
                    onClick={toggleTheme}
                    className="flex items-center gap-2 px-4 py-2 bg-[#F5F2ED] dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm"
                  >
                    {theme === 'light' ? (
                      <>
                        <Moon className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Dark Mode</span>
                      </>
                    ) : (
                      <>
                        <Sun className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Light Mode</span>
                      </>
                    )}
                  </button>
                </div>

                {user ? (
                  <div className="flex flex-col gap-4 pt-4 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                    <button 
                      onClick={() => { 
                        protectedAction(() => {
                          setCurrentView('profile'); 
                          setSelectedModule(null); 
                          setShowMobileMenu(false); 
                        });
                      }}
                      className="flex flex-col items-center justify-center gap-2 bg-[#141414] text-[#A9B388] px-4 py-4 rounded-sm border border-[#A9B388]/30 shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
                    >
                      <div className="flex items-center gap-3">
                        <UserIcon className="w-4 h-4" />
                        <span className="text-xs font-black tracking-[0.2em] uppercase">Open Profile</span>
                      </div>
                      <span className="text-[8px] font-bold text-[#A9B388]/40 uppercase tracking-[0.1em]">View Progress & Certificates</span>
                    </button>
                    <button 
                      onClick={() => { handleLogout(); setShowMobileMenu(false); }}
                      className="text-[#3C3633]/40 dark:text-[#F5F2ED]/40 text-xs font-black uppercase tracking-widest py-3 border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => { handleLogin(); setShowMobileMenu(false); }}
                    className="flex flex-col items-center justify-center gap-2 bg-[#141414] text-[#A9B388] px-4 py-4 rounded-sm border border-[#A9B388]/30 shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border border-[#A9B388]/40 flex items-center justify-center relative bg-[#141414]">
                        <div className="w-1.5 h-1.5 bg-[#A9B388] rounded-full shadow-[0_0_10px_#A9B388]" />
                      </div>
                      <span className="text-xs font-black tracking-[0.2em] uppercase">Connect to Isovist</span>
                    </div>
                    <span className="text-[8px] font-bold text-[#A9B388]/40 uppercase tracking-[0.1em]">Secure Environment Access</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <AnimatePresence mode="wait">
        {currentView === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {/* Hero Section */}
            <header className="pt-12 pb-0 px-6 relative overflow-hidden">
                <motion.div 
                  className="max-w-7xl mx-auto relative z-10 text-center md:text-left"
                >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* Centered Logo in Hero */}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, duration: 1 }}
                    className="flex justify-center mb-16"
                  >
                    <div className="flex items-center justify-center overflow-hidden w-64 h-64">
                      <img 
                        src="https://drive.google.com/thumbnail?id=1kykn5cQb95c9xqxXzAuj4kBC1g3vtD-X&sz=w1000" 
                        alt="ISOVIST Logo" 
                        className="w-full h-auto object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </motion.div>

                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-block text-[10px] font-black tracking-[0.4em] uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-6 w-full text-center"
                  >
                    Architectural Learning Environment
                  </motion.span>
                  <motion.h1 
                    initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ 
                      delay: 0.3, 
                      duration: 1.2, 
                      ease: [0.23, 1, 0.32, 1] 
                    }}
                    className="text-4xl md:text-[78px] font-display font-black tracking-tighter leading-[0.82] mb-[19px] max-w-5xl uppercase text-[#3C3633] dark:text-[#F5F2ED] mx-auto text-center"
                  >
                    Designing for a <span className="text-[#A9B388] font-serif italic uppercase relative inline-block">
                      <motion.span
                        animate={{ 
                          textShadow: [
                            "0 0 0px rgba(169, 179, 136, 0)",
                            "0 0 25px rgba(169, 179, 136, 0.4), 0 0 50px rgba(95, 111, 82, 0.2)",
                            "0 0 0px rgba(169, 179, 136, 0)"
                          ],
                          color: ["#A9B388", "#c5d1a1", "#A9B388"],
                          letterSpacing: ["0.01em", "0.05em", "0.01em"]
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      >
                        SUSTAINABLE
                      </motion.span>
                    </span> Future.
                  </motion.h1>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-lg text-[#3C3633]/60 dark:text-[#F5F2ED]/60 max-w-2xl mb-12 leading-relaxed font-medium mx-auto text-center"
                  >
                    Master the principles of environmental design through our curated self-learning modules. 
                    A modern approach to sustainable architecture education.
                  </motion.p>

                  {/* New Dynamic SDG Ribbon - Single Row */}
                  <div className="mb-16 relative -mx-6 overflow-hidden">
                    <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#F5F2ED] dark:from-[#1A1A1A] to-transparent z-10" />
                    <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#F5F2ED] dark:from-[#1A1A1A] to-transparent z-10" />
                    <div className="relative h-24 overflow-hidden">
                      <motion.div 
                        animate={{ x: [0, -2000] }}
                        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                        className="flex gap-2 whitespace-nowrap absolute left-0"
                      >
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="flex gap-2">
                            {SDG_DATA.map((sdg) => (
                              <motion.div
                                key={sdg.id}
                                whileHover={{ 
                                  scale: 1.8, 
                                  rotate: 0, 
                                  zIndex: 50,
                                  transition: { duration: 0.3, ease: "easeOut" }
                                }}
                                className="w-24 h-24 bg-white rounded-lg shadow-xl overflow-hidden border border-[#3C3633]/5 group relative cursor-pointer"
                              >
                                <img 
                                  src={getSDGIcon(sdg.id)} 
                                  alt={sdg.title}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2 text-center">
                                  <span className="text-[8px] font-black text-white uppercase leading-tight tracking-tighter">
                                    {sdg.title}
                                  </span>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        ))}
                      </motion.div>
                    </div>
                    
                    {/* Gradient Overlays for smooth edges */}
                    <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#F5F2ED] dark:from-[#1A1A1A] to-transparent z-20 pointer-events-none" />
                    <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#F5F2ED] dark:from-[#1A1A1A] to-transparent z-20 pointer-events-none" />
                  </div>


                </motion.div>
              </motion.div>

              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-1/2 h-full -z-10 opacity-10 pointer-events-none overflow-hidden">
                <div className="absolute top-20 right-20 w-64 h-64 border border-black rounded-full" />
                <div className="absolute top-40 right-40 w-96 h-96 border border-black rounded-full" />
                <div className="absolute -bottom-20 -right-20 w-[600px] h-[600px] border border-black rounded-full" />
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-grow max-w-7xl mx-auto px-6 w-full pb-24">
              {/* Advantages & Future Opportunities Section */}
              <section id="advantages-career-horizons" className="py-16 mb-16 border-b border-[#3C3633]/10 dark:border-[#F5F2ED]/10">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
                  <div className="max-w-2xl">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#A9B388] mb-2 block">
                      Vanguard Perspectives
                    </span>
                    <h2 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED]">
                      Skill-Building Horizontals
                    </h2>
                    <p className="text-[#3C3633]/60 dark:text-[#F5F2ED]/60 text-xs md:text-sm mt-3 font-medium leading-relaxed">
                      Bridge academic theory and professional design excellence. Master our interactive computational solvers, generate automated compliance reports, and map out career trajectories in carbon-neutral engineering.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                  {/* Left Column: Advantages & Skill-Building with the first Image */}
                  <div id="skill-building-advantages" className="space-y-8">
                    <div id="advantage-hero-card" className="relative rounded-sm overflow-hidden border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 shadow-lg group">
                      <div className="h-64 sm:h-80 overflow-hidden relative">
                        <img 
                          src={sustainableArchitectureRender} 
                          alt="Sustainable Skyscraper Terraces" 
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                          <span className="text-[8px] font-black uppercase tracking-widest text-[#A9B388]">Core Focus</span>
                          <h3 className="text-lg font-display font-black uppercase text-white mt-1">High-Performance Architectural Systems</h3>
                        </div>
                      </div>
                    </div>

                    {/* INTERACTIVE STUDENT STUDY GROWER COMPONENT */}
                    <div className="bg-[#FAF9F6] dark:bg-[#1C1C1C] rounded-sm p-6 border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 shadow-md">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Award className="w-5 h-5 text-[#A9B388]" />
                          <h4 className="text-xs font-black uppercase tracking-wider text-[#3C3633] dark:text-[#F5F2ED]">Learner Growth & Green Impact Meter</h4>
                        </div>
                        <span className="text-[10px] bg-[#A9B388]/20 text-[#A9B388] px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                          Interactive
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-5 leading-normal">
                        Increase your learning hours per week using the slider below to witness how professional competency, design estimation precision, and environmental carbon savings compound!
                      </p>

                      {/* Slider Control */}
                      <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-bold text-[#3C3633]/50 dark:text-[#F5F2ED]/50 uppercase tracking-wider">Weekly Commitment</span>
                          <span className="text-xs font-mono font-black text-[#A9B388]">{studyHours} Hours / Week</span>
                        </div>
                        <input 
                          type="range"
                          min="0"
                          max="15"
                          value={studyHours}
                          onChange={(e) => setStudyHours(Number(e.target.value))}
                          className="w-full h-1.5 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-lg appearance-none cursor-pointer accent-[#A9B388]"
                        />
                        <div className="flex justify-between text-[8px] text-[#3C3633]/30 dark:text-[#F5F2ED]/30 font-mono mt-1">
                          <span>0H (START)</span>
                          <span>5H (APPRENTICE)</span>
                          <span>10H (PRACTITIONER)</span>
                          <span>15H (EXPERT)</span>
                        </div>
                      </div>

                      {/* Dyn Level Badge & Progress */}
                      <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-sm p-4 mb-6 border border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest block">Unlocked Rank</span>
                            <span className="text-xs font-black uppercase text-[#3C3633] dark:text-[#F5F2ED] tracking-wide">
                              {studyHours === 0 ? 'Eco Novice' :
                               studyHours <= 3 ? 'Passive Design Apprentice' :
                               studyHours <= 7 ? 'Thermodynamic Practitioner' :
                               studyHours <= 11 ? 'Certified Performance Analyst' :
                               'Vanguard Eco-Architect'}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-black text-[#A9B388]">
                            {Math.round((studyHours / 15) * 100)}% Mastered
                          </span>
                        </div>
                        <div className="w-full bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 h-1.5 rounded-full overflow-hidden">
                          <motion.div 
                            className="bg-[#A9B388] h-full"
                            initial={{ width: '40%' }}
                            animate={{ width: `${(studyHours / 15) * 100}%` }}
                            transition={{ type: 'spring', stiffness: 80 }}
                          />
                        </div>
                      </div>

                      {/* Metrics Compounding */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="bg-[#FAF9F6] dark:bg-[#242424] p-3 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 text-center">
                          <span className="text-[8px] font-bold text-[#3C3633]/45 dark:text-[#F5F2ED]/45 uppercase block tracking-wider mb-1">Design Precision</span>
                          <span className="text-sm font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">
                            {45 + Math.round(studyHours * 3.3)}%
                          </span>
                        </div>
                        <div className="bg-[#FAF9F6] dark:bg-[#242424] p-3 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 text-center">
                          <span className="text-[8px] font-bold text-[#3C3633]/45 dark:text-[#F5F2ED]/45 uppercase block tracking-wider mb-1">Carbon Mitigated</span>
                          <span className="text-sm font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">
                            {(studyHours * 8.5).toFixed(0)} kg
                          </span>
                        </div>
                        <div className="bg-[#FAF9F6] dark:bg-[#242424] p-3 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 text-center">
                          <span className="text-[8px] font-bold text-[#3C3633]/45 dark:text-[#F5F2ED]/45 uppercase block tracking-wider mb-1">Compounding Score</span>
                          <span className="text-sm font-mono font-black text-[#A9B388]">
                            +{studyHours * 40} XP
                          </span>
                        </div>
                      </div>

                      {/* Interactive Student Mini-Trivia Challenge */}
                      <div className="mt-6 border-t border-[#3C3633]/10 dark:border-[#F5F2ED]/10 pt-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Zap className="w-3.5 h-3.5 text-[#A9B388]" />
                          <span className="text-[9px] font-black uppercase tracking-wider text-[#3C3633] dark:text-[#F5F2ED]">Interactive Climate mini-Quiz</span>
                        </div>
                        <div className="bg-[#A9B388]/5 p-3 rounded-sm border border-[#A9B388]/15">
                          <p className="text-[9px] text-[#3C3633] dark:text-[#F5F2ED] font-serif italic mb-2">
                            "In a Composite Climate zone, what architectural response works best across extreme seasonal shifts?"
                          </p>
                          <div className="grid grid-cols-1 gap-1.5">
                            <button 
                              onClick={() => alert(`Correct! Composite Climates have heavy diurnal variations in summer requiring high thermal mass, paired with high ventilation/shading for hot humid seasons.`)}
                              className="text-left text-[9px] bg-[#FAF9F6] dark:bg-[#242424] hover:bg-[#A9B388]/10 text-[#3C3633] dark:text-[#F5F2ED] p-2 border border-[#3C3633]/10 rounded-sm transition-all"
                            >
                              A) Thick building envelope with heavy thermal mass for hot-dry summer peaks, combined with high cross-ventilation during hot-wet monsoons.
                            </button>
                            <button 
                              onClick={() => alert(`Incorrect. Lightweight frameworks alone cannot absorb heavy diurnal solar radiation in hot-dry summer peaks.`)}
                              className="text-left text-[9px] bg-[#FAF9F6] dark:bg-[#242424] hover:bg-[#A9B388]/10 text-[#3C3633] dark:text-[#F5F2ED] p-2 border border-[#3C3633]/10 rounded-sm transition-all"
                            >
                              B) Fully lightweight structure without thermal masses, keeping curtains drawn permanently.
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Right Column: Career Pathways with the second Image */}
                  <div id="career-pathways-container" className="space-y-8">
                    <div id="pathway-hero-card" className="relative rounded-sm overflow-hidden border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 shadow-lg group">
                      <div className="h-64 sm:h-80 overflow-hidden relative">
                        <img 
                          src={sustainableEnergySimulation} 
                          alt="Thermodynamics Curve Screen" 
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                          <span className="text-[8px] font-black uppercase tracking-widest text-[#A9B388]">Empirical Validation</span>
                          <h3 className="text-lg font-display font-black uppercase text-white mt-1">Multi-Climate Thermodynamic Analytics</h3>
                        </div>
                      </div>
                    </div>

                    {/* INTERACTIVE STUDENT CAREER OUTCOMES COMPONENT */}
                    <div className="bg-[#FAF9F6] dark:bg-[#1C1C1C] rounded-sm p-6 border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 shadow-md">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-[#A9B388]" />
                          <h4 className="text-xs font-black uppercase tracking-wider text-[#3C3633] dark:text-[#F5F2ED]">Student Career Compass</h4>
                        </div>
                        <span className="text-[10px] bg-[#A9B388]/20 text-[#A9B388] px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                          Interactive
                        </span>
                      </div>

                      <p className="text-[11px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-5 leading-normal">
                        Select a sustainable engineering and architectural discipline to inspect targeted career pathways, earnings growth, and qualification benchmarks.
                      </p>

                      {/* Tab selection */}
                      <div className="flex flex-wrap gap-1.5 mb-5 border-b border-[#3C3633]/10 dark:border-[#F5F2ED]/10 pb-3">
                        {(['HVAC', 'Passive', 'Audit', 'Material'] as const).map((spec) => (
                          <button
                            key={spec}
                            onClick={() => setCareerInterest(spec)}
                            className={`px-3 py-1.5 rounded-sm font-mono text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                              careerInterest === spec 
                                ? 'bg-[#3C3633] dark:bg-[#A9B388] text-[#F5F2ED] dark:text-[#3C3633]' 
                                : 'bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 border border-[#3C3633]/15 text-[#3C3633] dark:text-[#F5F2ED] hover:bg-[#A9B388]/10'
                            }`}
                          >
                            {spec === 'HVAC' ? 'Psychrometry / HVAC' :
                             spec === 'Passive' ? 'Passive Shading' :
                             spec === 'Audit' ? 'Rating Systems' :
                             'Eco Circular Materials'}
                          </button>
                        ))}
                      </div>

                      {/* Display Pathway Card details dynamically based on selection */}
                      <div className="space-y-4">
                        {careerInterest === 'HVAC' && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-3"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest block">Role Target</span>
                                <h5 className="text-[12px] font-black uppercase text-[#3C3633] dark:text-[#F5F2ED]">Building Performance Analyst</h5>
                              </div>
                              <span className="flex items-center gap-1 text-[10px] bg-[#A9B388]/10 text-[#A9B388] px-2 py-0.5 rounded font-mono font-bold">
                                <TrendingUp className="w-3 h-3" /> +38% Regional Growth
                              </span>
                            </div>
                            <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed font-medium">
                              Translates cooling load requirements and moist-air properties using psychrometric systems into energy-efficient HVAC sizing, ventilation control, and active recovery coils.
                            </p>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Salary Boost</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">1.8x - 2.2x Baseline</span>
                              </div>
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Accreditation Match</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">ASHRAE BEMP / ISHRAE</span>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {careerInterest === 'Passive' && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-3"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest block">Role Target</span>
                                <h5 className="text-[12px] font-black uppercase text-[#3C3633] dark:text-[#F5F2ED]">Bioclimatic Design Consultant</h5>
                              </div>
                              <span className="flex items-center gap-1 text-[10px] bg-[#A9B388]/10 text-[#A9B388] px-2 py-0.5 rounded font-mono font-bold">
                                <TrendingUp className="w-3 h-3" /> +45% Rising Demand
                              </span>
                            </div>
                            <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed font-medium">
                              Leverages vernacular wind tower designs, earth air tunnels, adaptive ceiling structures, and custom louvers to minimize artificial mechanical dependency entirely.
                            </p>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Salary Boost</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">2.0x Industry Average</span>
                              </div>
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Accreditation Match</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">IGBC AP / GRIHA Evaluator</span>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {careerInterest === 'Audit' && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-3"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest block">Role Target</span>
                                <h5 className="text-[12px] font-black uppercase text-[#3C3633] dark:text-[#F5F2ED]">LEED Coordinator & BEE Auditor</h5>
                              </div>
                              <span className="flex items-center gap-1 text-[10px] bg-[#A9B388]/10 text-[#A9B388] px-2 py-0.5 rounded font-mono font-bold">
                                <TrendingUp className="w-3 h-3" /> +29% Steady Scaling
                              </span>
                            </div>
                            <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed font-semibold">
                              Manages energy consumption models and files regulatory certifications to ensure new and existing constructions satisfy strict net-zero guidelines.
                            </p>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Salary Boost</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">1.7x Baseline Standard</span>
                              </div>
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Accreditation Match</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">BEE Certified Auditor / LEED AP</span>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {careerInterest === 'Material' && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-3"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest block">Role Target</span>
                                <h5 className="text-[12px] font-black uppercase text-[#3C3633] dark:text-[#F5F2ED]">Circular Resource Architect</h5>
                              </div>
                              <span className="flex items-center gap-1 text-[10px] bg-[#A9B388]/10 text-[#A9B388] px-2 py-0.5 rounded font-mono font-bold">
                                <TrendingUp className="w-3 h-3" /> +52% Critical Need
                              </span>
                            </div>
                            <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed font-medium">
                              Estimates building material embodied carbons, selects low-energy local resources, and conducts modular lifecycle calculations to fulfill circular engineering.
                            </p>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Salary Boost</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">2.2x - 2.5x Standard</span>
                              </div>
                              <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-2 rounded-sm border border-[#3C3633]/10">
                                <span className="text-[8px] font-bold text-[#A9B388] block uppercase">Accreditation Match</span>
                                <span className="text-xs font-mono font-black text-[#3C3633] dark:text-[#F5F2ED]">LCA Certified Professional</span>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>

                    </div>
                  </div>
                </div>
              </section>

              {selectedLevel && (
                <div ref={modulesRef}>
                {/* Filters & Search */}
                <motion.div 
                  className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6 border-b border-[#3C3633]/10 dark:border-[#F5F2ED]/10 pb-6 pt-4"
                >
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all rounded-sm ${
                          selectedCategory === cat 
                            ? 'bg-[#3C3633] dark:bg-[#A9B388] text-[#F5F2ED] dark:text-[#3C3633]' 
                            : 'bg-[#FAF9F6] dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 hover:border-[#3C3633] dark:hover:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  
                  <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/40 dark:text-[#F5F2ED]/40" />
                    <input
                      type="text"
                      placeholder="Search modules..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm text-[#3C3633] dark:text-[#F5F2ED]"
                    />
                  </div>
                </motion.div>

                {((selectedCategory !== 'All' && CATEGORY_TAGLINES[selectedCategory]) || (selectedLevel === 'SYNAPSE' && CATEGORY_TAGLINES['SYNAPSE'])) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                  >
                    <p className="text-xl font-serif italic text-[#3C3633]/80 dark:text-[#F5F2ED]/80 border-l-4 border-[#A9B388] pl-6 py-2">
                      {selectedLevel === 'SYNAPSE' ? CATEGORY_TAGLINES['SYNAPSE'] : CATEGORY_TAGLINES[selectedCategory]}
                    </p>
                  </motion.div>
                )}

                {/* Module Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <AnimatePresence mode="popLayout">
                    {filteredModules.length === 0 ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="col-span-full py-20 text-center"
                      >
                        <div className="w-20 h-20 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-full flex items-center justify-center mx-auto mb-6">
                          <Search className="w-8 h-8 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />
                        </div>
                        <h3 className="text-2xl font-bold text-[#3C3633] dark:text-[#F5F2ED] mb-2">No modules found</h3>
                        <p className="text-[#3C3633]/60 dark:text-[#F5F2ED]/60 max-w-md mx-auto">
                          {selectedLevel === 'Post Graduate' 
                            ? "We're currently developing Post Graduate modules. Please check back soon!"
                            : "Try adjusting your search or category filters to find what you're looking for."}
                        </p>
                      </motion.div>
                    ) : (
                      filteredModules.map((module, index) => {
                        const progress = getModuleProgress(module);
                        const enrollment = getEnrollment(module.id);
                        const isEnrolled = !!enrollment && !isExpired(enrollment);
                        
                        return (
                          <motion.div
                            key={module.id}
                            layout
                            whileHover={{ y: -10 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ 
                              duration: 0.8, 
                              delay: index * 0.05,
                              ease: [0.16, 1, 0.3, 1]
                            }}
                            className="group cursor-pointer"
                            onClick={() => {
                              protectedAction(() => {
                                setSelectedModule(module);
                                addRecentModuleId(module.id);
                              });
                            }}
                            onMouseEnter={() => setHoveredModuleId(module.id)}
                            onMouseLeave={() => setHoveredModuleId(null)}
                          >
                            <div className="elegant-card rounded-sm overflow-hidden relative h-full flex flex-col">
                              {isEnrolled && (
                                <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 z-20">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    className="h-full bg-[#A9B388]" 
                                  />
                                </div>
                              )}
                              <div className="aspect-[16/10] overflow-hidden relative">
                                {module.image ? (
                                  <img 
                                    src={hoveredModuleId === module.id && module.hoverImage ? module.hoverImage : module.image} 
                                    alt={module.title}
                                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-80 blur-[0.5px]"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      if (!target.src.includes('placeholder')) {
                                        target.src = `https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800&h=600&q=placeholder`;
                                      }
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full bg-[#F5F2ED] dark:bg-[#1A1A1A] flex items-center justify-center">
                                    <Leaf className="w-8 h-8 text-[#3C3633]/10 dark:text-[#F5F2ED]/10" />
                                  </div>
                                )}
                                <div className="absolute top-4 left-4 flex flex-col gap-2">
                                  <span className="bg-[#3C3633] text-[#F5F2ED] text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-sm shadow-lg">
                                    {module.category}
                                  </span>
                                  {isEnrolled && (
                                    <span className="bg-[#A9B388] text-[#3C3633] text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-sm shadow-lg flex items-center gap-1">
                                      {progress === 100 ? (
                                        <>
                                          <CheckCircle className="w-2.5 h-2.5" /> Completed
                                        </>
                                      ) : (
                                        <>
                                          <Activity className="w-2.5 h-2.5" /> {progress}% Progress
                                        </>
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <div className="p-6 flex flex-col flex-grow">
                                <div className="flex justify-between items-start mb-3">
                                  <h3 className="text-lg font-display font-black leading-tight uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED] group-hover:text-[#A9B388] transition-colors">{module.title}</h3>
                                  {isEnrolled && (
                                    <div className="flex flex-col items-end">
                                      <span className="text-[7px] font-black uppercase tracking-widest text-[#A9B388]">Enrolled</span>
                                      <span className="text-[6px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mt-0.5">{enrollment.enrollmentId}</span>
                                    </div>
                                  )}
                                </div>
                                <p className="text-xs text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-6 line-clamp-2 font-medium leading-relaxed">{module.description}</p>
                                
                                <div className="mt-auto flex items-center justify-between pt-6 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                                  <div className="flex items-center gap-3">
                                    {isEnrolled ? (
                                      <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-[#A9B388]/10 flex items-center justify-center">
                                          <CircularProgressSmall progress={progress} />
                                        </div>
                                        <div className="flex flex-col">
                                          <span className="text-[8px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Continue</span>
                                          <span className="text-[7px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Module Progress</span>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-3">
                                        <div className="flex -space-x-2">
                                          {[1, 2, 3].map(i => (
                                            <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-[#3C3633] bg-[#F5F2ED] dark:bg-[#141414] overflow-hidden">
                                              <img src={`https://i.pravatar.cc/100?u=${module.id}${i}`} alt="User" referrerPolicy="no-referrer" />
                                            </div>
                                          ))}
                                        </div>
                                        <span className="text-[10px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40">120+ Enrolled</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1 text-[#3C3633] dark:text-[#F5F2ED] group-hover:gap-2 transition-all">
                                    <span className="text-[10px] font-black uppercase tracking-widest">{isEnrolled ? 'Resume' : 'View'}</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>
              </div>
              )}
            </main>
          </motion.div>
        )}

        {currentView === 'about' && (
          <motion.div
            key="about"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <AboutPage />
          </motion.div>
        )}

        {currentView === 'veridian' && (
          <motion.div
            key="veridian"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <VeridianPage user={user} theme={theme} onDownloadMasterReport={handleDownloadMasterReport} />
          </motion.div>
        )}

        {currentView === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, scale: 0.98, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <ProfileView 
              user={user} 
              enrollments={enrollments} 
              completedSessions={completedSessions}
              modules={MODULES}
              onClearData={handleClearAllData}
              onGenerateCertificate={generateCertificate}
              onDownloadMasterReport={handleDownloadMasterReport}
              onApplyCertificate={handleApplyCertificate}
            />
          </motion.div>
        )}

        {currentView === 'admin' && isAdmin && user && (
          <motion.div
            key="admin"
            className="pt-24 min-h-screen"
            initial={{ opacity: 0, scale: 0.98, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <AdminPortal currentAdmin={user} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Module Detail Modal */}
      <AnimatePresence>
        {selectedModule && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedModule(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="bg-[#FAF9F6] dark:bg-[#242424] w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-sm shadow-2xl relative z-10 flex flex-col md:flex-row"
            >
              <button 
                onClick={() => setSelectedModule(null)}
                className="absolute top-4 right-4 z-20 bg-[#FAF9F6]/80 dark:bg-[#242424]/80 backdrop-blur-sm p-2 rounded-full hover:bg-white dark:hover:bg-[#1A1A1A] transition-colors text-[#3C3633] dark:text-[#F5F2ED]"
              >
                <X className="w-6 h-6" />
              </button>

              <motion.div
                initial={{ x: 0, opacity: 1 }}
                animate={{ 
                  x: isSidebarVisible ? 0 : '-100%', 
                  opacity: isSidebarVisible ? 1 : 0,
                  width: isSidebarVisible ? '33.333333%' : '0%'
                }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="hidden md:flex relative border-r border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex-col min-h-[400px] md:min-h-0 overflow-hidden"
              >
                <div className="absolute inset-0 z-0">
                  {(selectedModule.sidebarImage || selectedModule.image) ? (
                    <img 
                      src={selectedModule.sidebarImage || selectedModule.image} 
                      alt={selectedModule.title}
                      className="w-full h-full object-cover blur-[4px] scale-110 opacity-70"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#E4E3E0] dark:bg-[#1A1A1A] flex items-center justify-center">
                      <Leaf className="w-12 h-12 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3C3633] via-[#3C3633]/80 to-[#3C3633]/40 dark:from-[#000000] dark:via-[#000000]/80 dark:to-[#000000]/40" />
                </div>
                
                <div className="relative z-10 flex flex-col h-full overflow-y-auto custom-scrollbar p-8 md:p-10 text-[#F5F2ED]">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] mb-2 inline-block opacity-60">{selectedModule.category}</span>
                    <h2 className="text-3xl font-black leading-[1] mb-6 uppercase tracking-tighter text-white">{selectedModule.title}</h2>
                    
                    <div className="space-y-8">
                      {getEnrollment(selectedModule.id) ? (
                        <div>
                          <div className="flex justify-center mb-6 text-white">
                            <CircularProgress progress={getModuleProgress(selectedModule)} />
                          </div>

                          <div className="mb-6">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[9px] font-black uppercase tracking-widest opacity-50">Progress</span>
                              <span className="text-[9px] font-black text-[#A9B388]">{getModuleProgress(selectedModule)}%</span>
                            </div>
                            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${getModuleProgress(selectedModule)}%` }}
                                className="h-full bg-[#A9B388]"
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 bg-white/5 rounded-sm border border-white/10 text-center">
                          <BookOpen className="w-8 h-8 mx-auto mb-4 text-[#A9B388]/60" />
                          <h4 className="text-[10px] font-black uppercase tracking-widest mb-2">Join the Course</h4>
                          <p className="text-[9px] opacity-60 leading-relaxed mb-6 italic">Enroll to start tracking your progress and earn a professional certificate upon completion.</p>
                          <button 
                            onClick={() => setShowEnrollForm(true)}
                            className="w-full py-3 bg-[#A9B388] text-[#3C3633] text-[9px] font-black uppercase tracking-widest rounded-sm hover:translate-y-[-2px] transition-all shadow-lg shadow-[#A9B388]/20"
                          >
                            Begin Enrollment
                          </button>
                        </div>
                      )}

                      {selectedModule.sdgs && selectedModule.sdgs.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-4 opacity-50">
                            <Leaf className="w-3 h-3" />
                            <span className="text-[8px] font-black uppercase tracking-widest">UN SDG Goals</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {selectedModule.sdgs.map(sdgId => {
                              const sdg = SDG_DATA.find(s => s.id === sdgId);
                              return (
                                <div 
                                  key={sdgId}
                                  className="bg-white/5 backdrop-blur-md rounded-sm p-3 flex flex-col items-center justify-center border border-white/10 hover:bg-white/10 transition-all group relative overflow-hidden"
                                  title={sdg?.title || `SDG Goal ${sdgId}`}
                                >
                                  <img 
                                    src={getSDGIcon(sdgId)} 
                                    alt={sdg?.title}
                                    className="w-10 h-10 object-contain mb-2 brightness-110"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="text-[7px] font-black text-white/80 uppercase leading-tight text-center">
                                    {sdg?.title || `Goal ${sdgId}`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {selectedModule.sessions?.some(s => s.isAssessment) && (
                        <div className="p-4 bg-white/5 rounded-sm border border-white/10 backdrop-blur-md">
                          <div className="flex items-center gap-2 mb-4">
                            <Award className="w-4 h-4 text-[#A9B388]" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Score Tracker</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 mb-4">
                            {selectedModule.sessions?.filter(s => s.isAssessment).map((s, i) => (
                              <div key={s.id} className="text-center">
                                <div className="text-[7px] uppercase opacity-40 mb-1">A{i+1}</div>
                                <div className="w-full py-1.5 bg-white/10 rounded-sm border border-white/5">
                                  <span className="text-xs font-bold">{assessmentMarks[s.id] || 0}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="pt-4 border-t border-white/5">
                            <ScoreTrendChart data={
                              selectedModule.sessions!
                                .filter(s => s.isAssessment)
                                .map((s, i) => ({
                                  name: `A${i + 1}`,
                                  score: assessmentMarks[s.id] || 0
                                }))
                            } />
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              <div 
                ref={modalContentRef}
                className={`transition-all duration-500 ease-[0.16,1,0.3,1] ${isSidebarVisible ? 'w-full md:w-2/3' : 'w-full'} p-8 md:p-12 overflow-y-auto custom-scrollbar bg-white dark:bg-[#242424]`}
              >
                  <div className="flex flex-wrap items-center gap-6 mb-8 text-[10px] font-bold uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">
                    <span className="flex items-center gap-1.5 text-[#3C3633] dark:text-[#F5F2ED]"><Clock className="w-4 h-4 text-[#A9B388]" /> {selectedModule.duration}</span>
                    <span className="flex items-center gap-1.5 text-[#3C3633] dark:text-[#F5F2ED]"><BarChart className="w-4 h-4 text-[#A9B388]" /> {selectedModule.difficulty}</span>
                    <span className="flex items-center gap-1.5 text-[#3C3633] dark:text-[#F5F2ED]"><Layers className="w-4 h-4 text-[#A9B388]" /> {selectedModule.sessions?.length || 0} Sessions</span>
                  </div>

                  {/* Module Overview Section */}
                  <div className="mb-16">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#A9B388] mb-6">Module Overview</h4>
                    <p className="text-sm md:text-base text-[#3C3633]/80 dark:text-[#F5F2ED]/80 leading-relaxed font-medium mb-8">
                      {selectedModule.description}
                    </p>
                    
                    {selectedModule.content && selectedModule.content.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedModule.content.map((item, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 bg-[#F5F2ED]/50 dark:bg-[#1A1A1A]/50 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 text-[11px] font-bold text-[#3C3633]/70 dark:text-[#F5F2ED]/70 uppercase tracking-tight">
                            <div className="w-1.5 h-1.5 bg-[#A9B388] rounded-full mt-1.5 shrink-0" />
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Resources Section - Visible even before enrollment */}
                  {selectedModule.resources && selectedModule.resources.length > 0 && (
                    <div className="mb-16">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#A9B388] mb-6">Reference Materials</h4>
                      <div className="flex flex-wrap gap-3">
                        {selectedModule.resources.map((res, i) => (
                          <a 
                            key={i}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-[#F5F2ED] dark:bg-[#1A1A1A] border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 rounded-sm text-[10px] font-black uppercase tracking-widest text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:border-[#A9B388] hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-all group"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#A9B388] group-hover:scale-110 transition-transform" />
                            {res.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mb-12">
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                      <h4 className="text-xl font-display font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED]">Curriculum Overview</h4>
                      {(() => {
                        const enrollment = getEnrollment(selectedModule.id);
                        if (enrollment) {
                          const expired = isExpired(enrollment);
                          return (
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-sm border ${expired ? 'bg-red-50 text-red-600 border-red-100' : 'bg-[#A9B388]/10 text-[#A9B388] border-[#A9B388]/20'}`}>
                              <Calendar className="w-3 h-3" />
                              <span className="text-[9px] font-black uppercase tracking-widest">
                                {expired ? 'Expired' : getTimeRemaining(enrollment)}
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    
                    <div className="space-y-6">
                      {selectedModule.sessions ? (
                        selectedModule.sessions.map((session, index) => {
                          const enrollment = getEnrollment(selectedModule.id);
                          const isEnrolled = !!enrollment && !isExpired(enrollment);
                          const isLocked = !isEnrolled || (index > 0 && !completedSessions[selectedModule.sessions![index - 1].id]);

                          return (
                            <div 
                              key={session.id} 
                              className={`p-6 border rounded-sm transition-all group ${completedSessions[session.id] ? 'bg-[#A9B388]/5 border-[#A9B388]/20 shadow-inner' : 'bg-white dark:bg-[#1A1A1A] border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm'} ${isLocked ? 'opacity-40 grayscale-[0.5]' : 'hover:border-[#A9B388]/30 hover:shadow-md'}`}
                            >
                              <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                                <div className="flex gap-4">
                                  {session.icon && IconMap[session.icon] && (
                                    <div className={`w-12 h-12 rounded-sm flex items-center justify-center flex-shrink-0 transition-all duration-500 group-hover:scale-105 ${completedSessions[session.id] ? 'bg-[#3C3633] dark:bg-[#000000] text-[#F5F2ED]' : 'bg-[#F5F2ED] dark:bg-[#000000] text-[#3C3633]/40 dark:text-[#F5F2ED]/40'} ${isLocked ? 'bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 text-[#3C3633]/20 dark:text-[#F5F2ED]/20' : ''}`}>
                                      {(() => {
                                        const Icon = IconMap[session.icon];
                                        return <Icon className="w-5 h-5" />;
                                      })()}
                                    </div>
                                  )}
                                  <div>
                                    <h5 className="text-sm font-black mb-1 tracking-tight text-[#3C3633] dark:text-[#F5F2ED] uppercase">{session.title}</h5>
                                    <p className="text-xs text-[#3C3633]/50 dark:text-[#F5F2ED]/50 leading-relaxed font-medium max-w-lg">{session.description}</p>
                                  </div>
                                </div>
                                
                                <div className="flex flex-col items-end gap-2 shrink-0">
                                  {isEnrolled && !isExpired(enrollment) ? (
                                    <>
                                      {session.isAssessment && (
                                        <a 
                                          href={session.assessmentUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className={`px-4 py-2 bg-[#3C3633] text-[#F5F2ED] text-[9px] font-black uppercase tracking-widest rounded-sm hover:bg-[#524B47] transition-all flex items-center gap-2 ${isLocked ? 'pointer-events-none opacity-50' : ''}`}
                                        >
                                          <Award className="w-3.5 h-3.5" /> Assessment
                                        </a>
                                      )}
                                      <button 
                                        onClick={() => toggleSession(session.id, selectedModule)}
                                        disabled={!isSessionToggleable(session.id, selectedModule)}
                                        className={`px-3 py-2 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border ${
                                          completedSessions[session.id] 
                                            ? 'bg-[#3C3633] text-[#F5F2ED] border-transparent' 
                                            : isSessionToggleable(session.id, selectedModule)
                                              ? 'bg-[#A9B388]/10 text-[#3C3633] hover:bg-[#A9B388]/20 border-[#A9B388]/20'
                                              : 'bg-[#F5F2ED] text-[#3C3633]/20 cursor-not-allowed border-transparent'
                                        }`}
                                      >
                                        {completedSessions[session.id] ? (
                                          <>
                                            <CheckCircle className="w-3.5 h-3.5 text-[#A9B388]" />
                                            Completed
                                          </>
                                        ) : (
                                          <>
                                            {isLocked ? (
                                              <Lock className="w-3.5 h-3.5" />
                                            ) : (
                                              <div className="w-3.5 h-3.5 rounded-full border-2 border-current opacity-20" />
                                            )}
                                            {isLocked ? 'Locked' : 'Mark Complete'}
                                          </>
                                        )}
                                      </button>
                                    </>
                                  ) : (
                                    <div className="flex items-center gap-2 px-3 py-1 bg-[#3C3633]/5 text-[#3C3633]/40 rounded-sm">
                                      <Lock className="w-3 h-3" />
                                      <span className="text-[9px] font-black uppercase tracking-widest">Enrolled Access Only</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {session.topics.length > 0 && (
                                <div className="ml-16 space-y-2">
                                  {session.topics.map((topic, i) => (
                                    <div key={i} className="flex items-center gap-2 text-[11px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 font-medium">
                                      <div className="w-1 h-1 bg-[#A9B388] rounded-full" />
                                      {topic}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {isEnrolled && (session.videoUrl || (session.resources && session.resources.length > 0)) && (
                                <div className="mt-6 pt-4 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex flex-wrap gap-2">
                                  {session.videoUrl && (
                                    <button 
                                      onClick={() => {
                                        markResourceOpened(session.id, 'Video Presentation', selectedModule.id);
                                        setFullscreenResource({
                                          url: session.videoUrl!,
                                          title: `${session.title} - Video Presentation`,
                                          type: 'video'
                                        });
                                      }}
                                      className="flex items-center gap-2 px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all bg-[#3C3633] text-[#F5F2ED] hover:bg-[#524B47] cursor-pointer"
                                    >
                                      <Video className="w-3 h-3" /> Watch Video
                                    </button>
                                  )}
                                  {session.resources && session.resources.map((res, i) => (
                                    <button 
                                      key={i} 
                                      onClick={() => {
                                        markResourceOpened(session.id, res.name, selectedModule.id);
                                        setFullscreenResource({
                                          url: res.url,
                                          title: `${session.title} - ${res.name}`,
                                          type: 'pdf'
                                        });
                                      }}
                                      className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                                        openedResources[`${session.id}-${res.name}`]
                                          ? 'bg-[#A9B388]/10 text-[#A9B388] border border-[#A9B388]/20'
                                          : 'bg-[#F5F2ED] dark:bg-[#1A1A1A] hover:bg-[#E8DED1] dark:hover:bg-[#333333] text-[#3C3633]/60 dark:text-[#F5F2ED]/60'
                                      }`}
                                    >
                                      <ExternalLink className="w-3 h-3" /> {res.name}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : null}
                    </div>
                  </div>
                        
                        <div className="pt-8 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5 space-y-4">
                          {(() => {
                            const enrollment = getEnrollment(selectedModule.id);
                            const isEnrolled = !!enrollment && !isExpired(enrollment);
                            
                            return isEnrolled && getModuleProgress(selectedModule) === 100 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#A9B388]/10 p-6 rounded-sm text-center">
                                  <MessageSquare className="w-6 h-6 text-[#A9B388] mx-auto mb-3" />
                                  <h5 className="text-[11px] font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED] mb-2">Share Feedback</h5>
                                  <button 
                                    onClick={() => setShowFeedbackForm(true)}
                                    className="w-full bg-[#3C3633] text-[#F5F2ED] py-2.5 rounded-sm text-[9px] font-black uppercase tracking-widest hover:bg-[#524B47] transition-all"
                                  >
                                    Give Feedback
                                  </button>
                                </div>
                                <div className={`p-6 rounded-sm text-center border ${showFeedbackForm ? 'bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 border-[#3C3633]/10 dark:border-[#F5F2ED]/10' : 'bg-gray-100 dark:bg-[#1A1A1A] border-gray-200 dark:border-gray-800 opacity-50'}`}>
                                  <Award className="w-6 h-6 text-[#3C3633] dark:text-[#F5F2ED] mx-auto mb-3" />
                                  <h5 className="text-[11px] font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED] mb-2">Get Certified</h5>
                                  {(() => {
                                    const isPending = enrollment?.certificateStatus === 'pending';
                                    const isGenerated = enrollment?.certificateGenerated;
                                    const feedbackCompleted = completedSessions[`feedback-${selectedModule.id}`];

                                    if (isGenerated) {
                                      return (
                                        <button 
                                          onClick={() => generateCertificate(selectedModule)}
                                          className="w-full bg-[#A9B388] text-[#3C3633] py-2.5 rounded-sm text-[9px] font-black uppercase tracking-widest hover:bg-[#98a27a] transition-all flex items-center justify-center gap-2"
                                        >
                                          <Download className="w-3 h-3" /> Download Certificate
                                        </button>
                                      );
                                    }

                                    if (isPending) {
                                      return (
                                        <div className="w-full py-2.5 rounded-sm text-[9px] font-black uppercase tracking-widest bg-yellow-500/10 text-yellow-600 border border-yellow-500/20 flex items-center justify-center gap-2">
                                          <Clock className="w-3 h-3" /> Awaiting Deployment
                                        </div>
                                      );
                                    }

                                    return (
                                      <button 
                                        disabled={!feedbackCompleted}
                                        onClick={() => handleApplyCertificate(selectedModule.id, selectedModule.title)}
                                        className={`w-full py-2.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all ${feedbackCompleted ? 'bg-[#3C3633] text-white hover:bg-[#524B47]' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                                      >
                                        {feedbackCompleted ? 'Apply for Certificate' : 'Submit Feedback First'}
                                      </button>
                                    );
                                  })()}
                                </div>
                              </div>
                            ) : (
                              <div className="bg-[#F5F2ED] dark:bg-[#1A1A1A] p-6 rounded-sm text-center border border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                                <Lock className="w-5 h-5 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 mx-auto mb-3" />
                                <p className="text-[10px] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-bold uppercase tracking-widest">
                                  {isEnrolled ? 'Complete all sessions to unlock feedback & certificate' : 'Enroll now to start your journey and earn certification'}
                                </p>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

      <AnimatePresence>
        {showEnrollForm && selectedModule && (
          <EnrollmentForm 
            moduleTitle={selectedModule.title}
            onClose={() => setShowEnrollForm(false)}
            onEnroll={handleEnroll}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFeedbackForm && selectedModule && (
          <FeedbackForm 
            moduleTitle={selectedModule.title}
            onClose={() => setShowFeedbackForm(false)}
            onSubmit={handleFeedbackSubmit}
          />
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-[#3C3633] text-[#F5F2ED] pt-20 pb-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white rounded-sm flex items-center justify-center overflow-hidden p-1 shadow-lg">
                  <img 
                    src="https://drive.google.com/uc?export=download&id=1kykn5cQb95c9xqxXzAuj4kBC1g3vtD-X" 
                    alt="ISOVIST Logo" 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="text-xl font-black uppercase tracking-tighter">ISO<span className="text-[#A9B388]">VIST</span></span>
              </div>
              <p className="text-[#F5F2ED]/60 max-w-sm text-sm leading-relaxed">
                A specialized learning environment dedicated to the advancement of sustainable architecture and environmental design principles.
              </p>
            </div>
            <div>
              <h4 className="text-[#A9B388] font-black uppercase tracking-widest text-xs mb-6">Explore</h4>
              <ul className="space-y-4 text-sm font-medium">
                <li><button onClick={() => { setCurrentView('home'); setSelectedModule(null); setSelectedLevel('Under Graduate'); setTimeout(() => { modulesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150); }} className="hover:text-[#A9B388] transition-colors">Modules</button></li>
                <li><button onClick={() => setCurrentView('about')} className="hover:text-[#A9B388] transition-colors">About Us</button></li>
                <li><button className="hover:text-[#A9B388] transition-colors">Resources</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[#A9B388] font-black uppercase tracking-widest text-xs mb-6">Support</h4>
              <ul className="space-y-4 text-sm font-medium">
                <li><button className="hover:text-[#A9B388] transition-colors">BVDU COA</button></li>
                <li><button className="hover:text-[#A9B388] transition-colors">Contact</button></li>
                <li className="pt-6 border-t border-[#F5F2ED]/10">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-1.5 rounded-sm flex items-center justify-center w-12 h-12">
                        <img 
                          src="https://drive.google.com/thumbnail?id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze&sz=w1000" 
                          alt="BVDU COA Logo" 
                          className="h-full w-auto object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[#F5F2ED]/40 text-[8px] uppercase tracking-widest font-black">Developed by</span>
                        <span className="text-[#F5F2ED] text-[9px] font-bold leading-tight max-w-[180px]">
                          Bharati Vidyapeeth (Deemed to be) University College of Architecture, Pune
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="pt-10 border-t border-[#F5F2ED]/10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 bg-white/10 rounded-sm flex items-center justify-center overflow-hidden p-0.5 backdrop-blur-sm">
                <img 
                  src="https://drive.google.com/uc?export=download&id=1kykn5cQb95c9xqxXzAuj4kBC1g3vtD-X" 
                  alt="ISOVIST Logo Small" 
                  className="w-full h-full object-contain grayscale opacity-50 contrast-125"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="text-[#F5F2ED]/40 text-xs font-medium">
                © 2026 ISOVIST. Bharati Vidyapeeth University.
              </p>
            </div>
            <div className="flex gap-6">
              <a href="#" className="text-[#F5F2ED]/40 hover:text-[#A9B388] transition-colors"><Activity className="w-5 h-5" /></a>
            </div>
          </div>
        </div>
      </footer>

      {/* Clear Data Confirmation Modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowClearConfirm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative bg-[#F5F2ED] dark:bg-[#1A1A1A] p-10 rounded-sm max-w-md w-full shadow-2xl border border-[#3C3633]/5 dark:border-[#F5F2ED]/5"
            >
              <div className="w-12 h-12 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-sm flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-6 h-6 text-[#3C3633]/40 dark:text-[#F5F2ED]/40" />
              </div>
              <h3 className="text-lg font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] text-center mb-2 uppercase">Clear All Data?</h3>
              <p className="text-[#3C3633]/60 dark:text-[#F5F2ED]/60 text-center mb-8 text-xs leading-relaxed font-medium">
                Are you sure you want to clear all your enrollments and progress? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 px-6 py-3 border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 text-[#3C3633]/40 dark:text-[#F5F2ED]/40 text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-[#E8DED1] dark:hover:bg-[#242424] transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmClearData}
                  className="flex-1 px-6 py-3 bg-[#3C3633] text-[#F5F2ED] text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-[#524B47] transition-all shadow-lg"
                >
                  Clear Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear Success Modal */}
      <AnimatePresence>
        {showClearSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowClearSuccess(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative bg-[#F5F2ED] dark:bg-[#1A1A1A] p-10 rounded-sm max-w-md w-full shadow-2xl border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 text-center"
            >
              <div className="w-12 h-12 bg-[#A9B388]/10 rounded-sm flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-6 h-6 text-[#A9B388]" />
              </div>
              <h3 className="text-lg font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] mb-2 uppercase">Data Cleared</h3>
              <p className="text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-8 text-xs leading-relaxed font-medium">
                All your enrollments and progress have been successfully reset.
              </p>
              <button 
                onClick={() => setShowClearSuccess(false)}
                className="w-full px-6 py-3 bg-[#3C3633] text-[#F5F2ED] text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-[#524B47] transition-all"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {fullscreenResource && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100000] bg-[#1C1A19]/98 flex flex-col backdrop-blur-md"
          >
            {/* Header bar */}
            <div className="flex justify-between items-center px-6 py-4 bg-[#3C3633] text-[#F5F2ED] border-b border-[#F5F2ED]/10 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-sm bg-[#A9B388]/20 flex items-center justify-center text-[#A9B388]">
                  {fullscreenResource.type === 'video' ? (
                    <Video className="w-4 h-4" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#F5F2ED]">{fullscreenResource.title}</h3>
                  <p className="text-[8px] font-bold text-[#A9B388] uppercase tracking-wider">Direct Media Mode • Click Close to return</p>
                </div>
              </div>
              
              <button 
                onClick={() => setFullscreenResource(null)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-sm text-[9px] font-black uppercase tracking-widest transition-all shadow-sm cursor-pointer border-0"
              >
                <X className="w-4 h-4" /> Exit Fullscreen
              </button>
            </div>
            
            {/* Viewer Iframe Frame */}
            <div className="relative flex-grow w-full h-full bg-[#121110]">
              {/* Backing loading animation */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/40 pointer-events-none select-none">
                <RefreshCw className="w-8 h-8 animate-spin text-[#A9B388]" />
                <span className="text-[10px] font-black uppercase tracking-widest animate-pulse">Initializing Media Stream...</span>
              </div>
              
              {/* Actual Google Drive Embed */}
              <iframe 
                src={getDriveEmbedUrl(fullscreenResource.url)} 
                className="relative z-10 w-full h-full border-0 shadow-2xl"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CustomModal 
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmLabel={modalConfig.confirmLabel}
        cancelLabel={modalConfig.cancelLabel}
        onConfirm={modalConfig.onConfirm}
        type={modalConfig.type}
        inputValue={modalConfig.inputValue}
        onInputChange={(val) => setModalConfig(prev => ({ ...prev, inputValue: val }))}
      />
        {showAuthModal && !user && (
          <AuthScreen 
            onSuccess={() => setShowAuthModal(false)} 
            onClose={() => setShowAuthModal(false)} 
          />
        )}
        
        <GlobalAIAssistant 
          currentView={currentView}
          selectedModule={selectedModule}
          user={user}
          enrollments={enrollments}
        />
        </div>
      )}
    </ErrorBoundary>
  );
}
