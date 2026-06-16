import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  BookOpen, 
  CheckCircle, 
  Clock, 
  BarChart3,
  ChevronRight,
  Award,
  Calendar,
  Edit2,
  Save,
  X,
  Phone,
  Building,
  Mail,
  Camera,
  Download,
  Layout,
  Zap,
  FileText
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Enrollment, Module, UserProfile } from './types';
import { getRecentModulesIds } from './lib/recentHistory';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import DriveWorkspace from './components/DriveWorkspace';

interface ProfileViewProps {
  user: UserProfile;
  enrollments: Enrollment[];
  completedSessions: Record<string, boolean>;
  modules: Module[];
  onClearData?: () => void;
  onGenerateCertificate?: (module: Module) => void;
  onDownloadMasterReport?: () => void;
  onApplyCertificate?: (moduleId: string, moduleTitle: string) => void;
}

const COLORS = ['#A9B388', '#5F6F52', '#3C3633', '#FEFAE0', '#E8DED1'];

const STATS_TOOLS_COUNT = 10; // From VeridianPage TOOLS array

export default function ProfileView({ 
  user, 
  enrollments, 
  completedSessions, 
  modules, 
  onClearData, 
  onGenerateCertificate, 
  onDownloadMasterReport,
  onApplyCertificate
}: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [activeDashboard, setActiveDashboard] = useState<'SLMs' | 'SYNAPSE' | 'GoogleDrive'>('SLMs');
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    instituteName: user?.instituteName || '',
    photoURL: user?.photoURL || ''
  });
  const [isSaving, setIsSaving] = useState(false);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-[#3C3633] dark:text-[#F5F2ED]">
        <div className="w-24 h-24 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-sm flex items-center justify-center mb-8">
          <UserIcon className="w-12 h-12 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />
        </div>
        <h2 className="text-3xl font-black uppercase tracking-tighter">Please sign in to view your profile</h2>
      </div>
    );
  }

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        ...editForm,
        updatedAt: serverTimestamp()
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const slmModules = modules.filter(m => m.level !== 'SYNAPSE');
  const synapseModules = modules.filter(m => m.level === 'SYNAPSE');

  const recentModuleIds = getRecentModulesIds();
  const recentModules = recentModuleIds
    .map(id => modules.find(m => m.id === id))
    .filter(Boolean) as Module[];

  const getModuleStats = (moduleList: Module[]) => {
    return moduleList.map(m => {
      const enrollment = enrollments.find(e => e.moduleId === m.id);
      if (!enrollment) return null;

      const totalSessions = m.sessions?.length || 0;
      const completedCount = m.sessions?.filter(s => completedSessions[s.id]).length || 0;
      const progress = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

      return {
        ...m,
        enrolledAt: enrollment.enrolledAt,
        completedCount,
        totalSessions,
        progress,
        certificateGenerated: enrollment.certificateGenerated,
        certificateStatus: enrollment.certificateStatus || 'not_applied'
      };
    }).filter(Boolean) as any[];
  };

  const activeModules = getModuleStats(
    activeDashboard === 'SLMs' 
      ? slmModules 
      : (activeDashboard === 'SYNAPSE' ? synapseModules : [])
  );
  
  const eligibleCertificates = getModuleStats(modules).filter(m => m.progress === 100);

  const chartData = activeModules.length > 0 
    ? activeModules.map(m => ({ name: m.title, value: m.progress }))
    : [{ name: 'No Progress', value: 0 }];

  return (
    <div className="pt-40 pb-32 px-6 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto relative z-10"
      >
        {/* Profile Header */}
        <div className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="relative group">
              <div className="w-40 h-40 bg-[#3C3633] dark:bg-[#000000] rounded-sm flex items-center justify-center text-[#F5F2ED] text-5xl font-black shadow-xl overflow-hidden border-4 border-white dark:border-[#3C3633]">
                {editForm.photoURL ? (
                  <img src={editForm.photoURL} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  user.name?.charAt(0) || 'U'
                )}
              </div>
              {isEditing && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              )}
            </div>
            
            <div className="flex-1 text-center md:text-left">
              {isEditing ? (
                <div className="space-y-4 max-w-md">
                  <input 
                    type="text" 
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full text-3xl font-black uppercase tracking-tighter bg-[#F5F2ED] dark:bg-[#1A1A1A] border-b-2 border-[#3C3633] dark:border-[#F5F2ED] outline-none px-2 text-[#3C3633] dark:text-[#F5F2ED]"
                    placeholder="Full Name"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 bg-[#F5F2ED] dark:bg-[#1A1A1A] p-2 rounded-sm">
                      <Phone className="w-3 h-3 opacity-40 text-[#3C3633] dark:text-[#F5F2ED]" />
                      <input 
                        type="text" 
                        value={editForm.mobile}
                        onChange={(e) => setEditForm(prev => ({ ...prev, mobile: e.target.value }))}
                        className="bg-transparent outline-none text-xs font-bold w-full text-[#3C3633] dark:text-[#F5F2ED]"
                        placeholder="Mobile Number"
                      />
                    </div>
                    <div className="flex items-center gap-2 bg-[#F5F2ED] dark:bg-[#1A1A1A] p-2 rounded-sm">
                      <Building className="w-3 h-3 opacity-40 text-[#3C3633] dark:text-[#F5F2ED]" />
                      <input 
                        type="text" 
                        value={editForm.instituteName}
                        onChange={(e) => setEditForm(prev => ({ ...prev, instituteName: e.target.value }))}
                        className="bg-transparent outline-none text-xs font-bold w-full text-[#3C3633] dark:text-[#F5F2ED]"
                        placeholder="Institute/Company"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] mb-3 leading-none">{user.name}</h1>
                  <div className="flex flex-wrap justify-center md:justify-start gap-6 text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-bold text-sm mb-6">
                    <span className="flex items-center gap-2 font-black uppercase tracking-tighter text-[#A9B388] px-3 py-1 bg-[#A9B388]/5 rounded-sm border border-[#A9B388]/10"><Mail className="w-3 h-3" /> {user.email}</span>
                    {user.mobile && <span className="flex items-center gap-2 text-[#3C3633] dark:text-[#F5F2ED]"><Phone className="w-3 h-3" /> {user.mobile}</span>}
                    {user.instituteName && <span className="flex items-center gap-2 text-[#3C3633] dark:text-[#F5F2ED]"><Building className="w-3 h-3" /> {user.instituteName}</span>}
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col gap-3">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-6 py-2 bg-[#3C3633] dark:bg-[#000000] text-white rounded-sm text-[9px] font-black uppercase tracking-widest hover:bg-[#524B47] dark:hover:bg-[#1A1A1A] transition-all disabled:opacity-50 border dark:border-[#F5F2ED]/10"
                  >
                    {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Profile
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="flex items-center gap-2 px-6 py-2 border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 text-[#3C3633] dark:text-[#F5F2ED] rounded-sm text-[9px] font-black uppercase tracking-widest hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A] transition-all"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-6 py-2 bg-[#3C3633] dark:bg-[#000000] text-white rounded-sm text-[9px] font-black uppercase tracking-widest hover:bg-[#524B47] dark:hover:bg-[#1A1A1A] transition-all shadow-lg border dark:border-[#F5F2ED]/10"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* New Personalized Analytics Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm text-center group hover:border-[#A9B388] transition-all">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3C3633]/30 dark:text-[#F5F2ED]/30 mb-4">Total Modules Available</h3>
            <div className="text-5xl font-black text-[#3C3633] dark:text-[#F5F2ED] mb-2">{modules.length}</div>
            <p className="text-[8px] font-bold text-[#A9B388] uppercase tracking-widest">Active Curriculum</p>
          </div>
          
          <div className="bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm text-center group hover:border-[#A9B388] transition-all">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3C3633]/30 dark:text-[#F5F2ED]/30 mb-4">Veridian Tools</h3>
            <div className="text-5xl font-black text-[#3C3633] dark:text-[#F5F2ED] mb-2">{STATS_TOOLS_COUNT}</div>
            <p className="text-[8px] font-bold text-[#A9B388] uppercase tracking-widest">Engineering Suite</p>
          </div>

          <div className="bg-[#3C3633] p-8 rounded-sm shadow-xl text-center relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Layout className="w-16 h-16 text-white" />
             </div>
             <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-4">Enrolled Modules</h4>
             <div className="text-5xl font-black text-white mb-2">{enrollments.length}</div>
             <div className="w-full h-1.5 bg-white/5 rounded-full mt-4 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(enrollments.length / modules.length) * 100}%` }}
                  className="h-full bg-[#A9B388]"
                />
             </div>
          </div>

          <div className="bg-[#A9B388] p-8 rounded-sm shadow-xl text-center relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Award className="w-16 h-16 text-[#3C3633]" />
             </div>
             <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3C3633]/40 mb-4">Active Certificates</h4>
             <div className="text-5xl font-black text-[#3C3633] mb-2">
                {enrollments.filter(e => e.certificateStatus === 'approved' || e.certificateGenerated).length}
             </div>
             <p className="text-[8px] font-bold text-[#3C3633]/60 uppercase tracking-widest">Verified Credentials</p>
          </div>
        </div>

        {/* Recently Viewed Section */}
        {recentModules.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#3C3633]/30 dark:text-[#F5F2ED]/30 mb-4 flex items-center gap-3">
              <Clock className="w-3 h-3" /> Recently Interacted
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentModules.map((module) => (
                <div 
                  key={module.id}
                  className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 p-4 rounded-sm border border-transparent hover:border-[#A9B388]/30 transition-all group flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-sm overflow-hidden bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 flex-shrink-0">
                    {module.image ? (
                      <img src={module.image} alt={module.title} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[10px] font-black uppercase truncate text-[#3C3633] dark:text-[#F5F2ED] group-hover:text-[#A9B388] transition-colors">{module.title}</h4>
                    <p className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">{module.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Dashboard Navigation */}
        <div className="flex gap-4 mb-10 overflow-x-auto pb-4 custom-scrollbar">
          <button 
            onClick={() => setActiveDashboard('SLMs')}
            className={`flex items-center gap-3 px-8 py-4 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeDashboard === 'SLMs' ? 'bg-[#3C3633] dark:bg-[#A9B388] text-white dark:text-[#3C3633] shadow-lg' : 'bg-white dark:bg-[#242424] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A]'}`}
          >
            <Layout className="w-4 h-4" />
            SLMs Dashboard
          </button>
          <button 
            onClick={() => setActiveDashboard('SYNAPSE')}
            className={`flex items-center gap-3 px-8 py-4 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeDashboard === 'SYNAPSE' ? 'bg-[#A9B388] text-[#3C3633]' : 'bg-white dark:bg-[#242424] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A]'}`}
          >
            <Zap className="w-4 h-4" />
            SYNAPSE Dashboard
          </button>
          <button 
            onClick={() => setActiveDashboard('GoogleDrive')}
            className={`flex items-center gap-3 px-8 py-4 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeDashboard === 'GoogleDrive' ? 'bg-[#A9B388] text-[#3C3633]' : 'bg-white dark:bg-[#242424] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A]'}`}
          >
            <svg className="w-4 h-4 text-green-700 dark:text-green-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.347 13.921l-3.321-5.753h-8.052l3.321 5.753h8.052zm-1.83-8.052L14.196 2.5h-8.053l3.321 3.369h8.053zm-10.237 8.052l-3.313-5.753L.614 13.921l3.32 5.753h6.611l-3.313-5.753V13.921z"/>
            </svg>
            Google Drive Workspace
          </button>
          <button 
            className="flex items-center gap-3 px-8 py-4 bg-white dark:bg-[#242424] border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 rounded-sm text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED] hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A] transition-all whitespace-nowrap"
            onClick={onDownloadMasterReport}
          >
            <FileText className="w-4 h-4 text-red-800 dark:text-red-400" />
            Master Report
          </button>
          <button 
            className="flex items-center gap-3 px-8 py-4 bg-white dark:bg-[#242424] border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 rounded-sm text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED] hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A] transition-all whitespace-nowrap"
            onClick={() => {
              const el = document.getElementById('certificates-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <Award className="w-4 h-4 text-[#A9B388]" />
            Certificates
          </button>
        </div>

        {activeDashboard === 'GoogleDrive' ? (
          <div className="w-full">
            <DriveWorkspace userEnrollments={enrollments} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Progress Overview */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#3C3633] dark:bg-[#000000] rounded-sm flex items-center justify-center shadow-lg border dark:border-[#F5F2ED]/10">
                  <BarChart3 className="w-5 h-5 text-[#F5F2ED]" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED]">
                  {activeDashboard} Progress
                </h2>
              </div>
            </div>
            
            <div className="space-y-8">
              {activeModules.length === 0 ? (
                <div className="p-20 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-sm text-center border border-dashed border-[#3C3633]/10 dark:border-[#F5F2ED]/10">
                  <p className="text-[#3C3633]/30 dark:text-[#F5F2ED]/30 font-black uppercase tracking-widest text-sm">No active {activeDashboard} enrollments found.</p>
                </div>
              ) : (
                activeModules.map((module) => (
                  <div 
                    key={module.id} 
                    className="elegant-card p-8 bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED] mb-2">{module.title}</h3>
                        <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-[#3C3633]/30 dark:text-[#F5F2ED]/30">
                          <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#A9B388]" /> {new Date(module.enrolledAt).toLocaleDateString()}</span>
                          <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-[#3C3633]/40 dark:text-[#F5F2ED]/40" /> {module.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        {module.progress === 100 && (
                          <>
                            {module.certificateGenerated ? (
                              <div className="mr-4 px-4 py-1.5 bg-green-500/10 text-green-600 text-[8px] font-black uppercase tracking-widest rounded-sm border border-green-500/20 flex items-center gap-2">
                                <CheckCircle className="w-3 h-3" /> Certificate Ready
                              </div>
                            ) : module.certificateStatus === 'pending' ? (
                              <div className="mr-4 px-4 py-1.5 bg-yellow-500/10 text-yellow-600 text-[8px] font-black uppercase tracking-widest rounded-sm border border-yellow-500/20 flex items-center gap-2">
                                <Clock className="w-3 h-3" /> Still Pending Approval
                              </div>
                            ) : (
                              <button 
                                onClick={() => onApplyCertificate?.(module.id, module.title)}
                                className="mr-4 px-4 py-1.5 bg-[#A9B388] text-[#3C3633] text-[9px] font-black uppercase tracking-widest rounded-sm hover:bg-[#3C3633] dark:hover:bg-[#1A1A1A] hover:text-[#F5F2ED] transition-all flex items-center gap-2"
                              >
                                <Award className="w-3 h-3" /> Apply for Certificate
                              </button>
                            )}
                          </>
                        )}
                        <div className="bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 px-4 py-2 rounded-sm border border-[#3C3633]/10 dark:border-[#F5F2ED]/10">
                          <span className="text-xl font-black text-[#3C3633] dark:text-[#F5F2ED]">{module.progress}%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="w-full h-2 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-full overflow-hidden mb-6">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${module.progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-[#A9B388] rounded-full"
                      />
                    </div>
                    
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                      <span className="text-[#3C3633]/40 dark:text-[#F5F2ED]/40">{module.completedCount} / {module.totalSessions} Sessions Completed</span>
                      <button className="text-[#3C3633] dark:text-[#F5F2ED] hover:text-[#A9B388] flex items-center gap-2 transition-colors group">
                        Continue Learning <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Certificates Section */}
            <div id="certificates-section" className="mt-24">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-10 h-10 bg-[#A9B388] rounded-sm flex items-center justify-center shadow-lg border dark:border-[#3C3633]/10">
                  <Award className="w-5 h-5 text-[#3C3633]" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED]">My Certificates</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {eligibleCertificates.length === 0 ? (
                  <div className="col-span-full p-12 bg-white dark:bg-[#242424] rounded-sm border border-dashed border-[#3C3633]/10 dark:border-[#F5F2ED]/10 text-center">
                    <Award className="w-12 h-12 text-[#3C3633]/10 dark:text-[#F5F2ED]/10 mx-auto mb-4" />
                    <p className="text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-black uppercase tracking-widest text-[10px]">Complete a module to unlock your certificate</p>
                  </div>
                ) : (
                  eligibleCertificates.map(module => (
                    <div key={module.id} className="bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#A9B388] shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-6">
                          <Award className="w-8 h-8 text-[#A9B388]" />
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-sm ${
                            module.certificateGenerated ? 'bg-[#A9B388]/10 text-[#A9B388]' : 'bg-yellow-500/10 text-yellow-600'
                          }`}>
                            {module.certificateGenerated ? 'Verified' : 'Approval Pending'}
                          </span>
                        </div>
                        <h3 className="text-lg font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED] mb-2">{module.title}</h3>
                        <p className="text-[10px] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-bold uppercase tracking-widest mb-8">Completed 100%</p>
                      </div>
                      
                      {module.certificateGenerated ? (
                        <button 
                          onClick={() => onGenerateCertificate?.(module)}
                          className="w-full py-3 bg-[#3C3633] dark:bg-[#000000] text-white rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-[#524B47] dark:hover:bg-[#1A1A1A] transition-all border dark:border-[#F5F2ED]/10"
                        >
                          <Download className="w-4 h-4" />
                          Download Certificate
                        </button>
                      ) : (
                        <div className="w-full py-3 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 text-[#3C3633]/40 dark:text-[#F5F2ED]/40 border border-dashed border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3">
                          <Clock className="w-4 h-4" />
                          Awaiting Admin Approval
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Visual Stats */}
          <div className="space-y-10">
            <div className="bg-[#3C3633] dark:bg-[#000000] p-10 rounded-sm text-[#F5F2ED] shadow-xl relative overflow-hidden border dark:border-[#F5F2ED]/5">
              <h2 className="text-xl font-black uppercase tracking-tighter mb-8 flex items-center gap-3 relative z-10">
                <BarChart3 className="w-6 h-6 text-[#A9B388]" /> {activeDashboard} Stats
              </h2>
              
              <div className="h-64 w-full relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={8}
                      dataKey="value"
                      stroke="none"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={activeModules.length > 0 ? COLORS[index % COLORS.length] : '#524B47'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#3C3633', border: 'none', borderRadius: '4px', color: '#F5F2ED', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                      itemStyle={{ color: '#F5F2ED' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-8 space-y-4 relative z-10">
                {activeModules.length > 0 ? (
                  activeModules.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="opacity-60 truncate max-w-[140px]">{item.name}</span>
                      </div>
                      <span className="text-[#F5F2ED]">{item.value}%</span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-[10px] opacity-30 uppercase tracking-widest font-black">No data available</p>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-6">Completion Status</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeModules}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3C363310" />
                    <XAxis dataKey="name" hide />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip 
                      cursor={{ fill: '#3C363305' }}
                      contentStyle={{ backgroundColor: '#3C3633', border: 'none', borderRadius: '4px', color: '#F5F2ED', fontSize: '8px', fontWeight: '900', textTransform: 'uppercase' }}
                    />
                    <Bar dataKey="value" fill="#A9B388" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-6 pt-6 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                <div className="flex justify-between items-end">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Overall Average</span>
                  <span className="text-2xl font-black text-[#3C3633] dark:text-[#F5F2ED]">
                    {activeModules.length > 0 
                      ? Math.round(activeModules.reduce((acc, m) => acc + m.progress, 0) / activeModules.length)
                      : 0}%
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#A9B388] p-10 rounded-sm text-[#3C3633] shadow-lg relative overflow-hidden group">
              <h3 className="font-black uppercase tracking-tighter mb-3 text-[#3C3633]/60">Learning Streak</h3>
              <p className="text-6xl font-black mb-6 leading-none">7 Days</p>
              <p className="text-sm font-bold opacity-90 leading-relaxed">
                You're unstoppable! Keep completing sessions to maintain your streak and unlock your certificate.
              </p>
            </div>
          </div>
        </div>
        )}
      </motion.div>
    </div>
  );
}

const RefreshCw = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
);
