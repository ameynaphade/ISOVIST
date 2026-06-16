import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  Activity, 
  Award, 
  Search, 
  Filter, 
  Download, 
  CheckCircle, 
  XCircle, 
  Shield, 
  ShieldAlert,
  ChevronRight,
  MoreVertical,
  Clock,
  ExternalLink,
  Check,
  X,
  RefreshCw,
  Mail,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  fetchAllUsers, 
  updateUserRole, 
  subscribeToActiveUsers, 
  fetchAllEnrollmentsAcrossUsers,
  UserProfile 
} from '../services/adminService';
import { 
  subscribeToCertificateRequests, 
  approveCertificateRequest, 
  rejectCertificateRequest,
  CertificateRequest 
} from '../services/certificateService';
import { MODULES } from '../constants';

const AdminPortal: React.FC<{ currentAdmin: UserProfile }> = ({ currentAdmin }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'enrollments' | 'active' | 'certificates' | 'automation'>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [activeUsers, setActiveUsers] = useState<UserProfile[]>([]);
  const [certRequests, setCertRequests] = useState<CertificateRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filters
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'enrolled' | 'registered'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');

  const categories = ['All', 'Design', 'Materials', 'Systems', 'Theory'];
  const moduleNames = Array.from(new Set(enrollments.map(e => e.moduleId)));

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [allUsers, allEnrollments] = await Promise.all([
          fetchAllUsers(),
          fetchAllEnrollmentsAcrossUsers()
        ]);
        setUsers(allUsers);
        setEnrollments(allEnrollments);
      } catch (err) {
        console.error("Failed to load admin data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    // Real-time subscriptions
    const unsubActive = subscribeToActiveUsers(setActiveUsers);
    const unsubCerts = subscribeToCertificateRequests(setCertRequests);

    return () => {
      unsubActive();
      unsubCerts();
    };
  }, []);

  const handleToggleAdmin = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await updateUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      alert("Failed to update role");
    }
  };

  const handleApproveCert = async (request: CertificateRequest) => {
    try {
      await approveCertificateRequest(request.id!, request.userId, request.moduleId);
    } catch (err) {
      alert("Approval failed");
    }
  };

  const handleRejectCert = async (requestId: string) => {
    const reason = prompt("Enter rejection reason:");
    if (reason === null) return;
    try {
      await rejectCertificateRequest(requestId, reason);
    } catch (err) {
      alert("Rejection failed");
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;

    if (roleFilter === 'admin') return u.role === 'admin';
    if (roleFilter === 'enrolled') {
      return enrollments.some(e => e.userId === u.uid || e.userEmail === u.email);
    }
    if (roleFilter === 'registered') return true; // All registered accounts

    return true;
  });

  const filteredEnrollments = enrollments.filter(en => {
    const module = MODULES.find(m => m.id === en.moduleId);
    
    if (categoryFilter !== 'All' && module?.category !== categoryFilter) return false;
    if (moduleFilter !== 'All' && en.moduleId !== moduleFilter) return false;
    
    return true; 
  });

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar / Topbar for Admin */}
      <div className="border-b border-[#141414] bg-white px-8 py-6 flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-5 h-5" />
            <h1 className="text-xl font-black uppercase tracking-tighter">ISOVIST COMMAND CENTER</h1>
          </div>
          <p className="text-[10px] font-bold text-[#141414]/40 uppercase tracking-widest italic font-serif">
            System Administrator: {currentAdmin.name} ({currentAdmin.email})
          </p>
        </div>
        
        <div className="flex gap-1 bg-[#141414]/5 p-1 rounded-sm border border-[#141414]/10">
          {(['users', 'enrollments', 'active', 'certificates', 'automation'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab 
                ? 'bg-[#141414] text-white shadow-lg' 
                : 'hover:bg-[#141414]/10 text-[#141414]/60'
              }`}
            >
              {tab === 'automation' ? 'Batch Automation' : tab}
              {tab === 'certificates' && certRequests.filter(r => r.status === 'pending').length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center w-4 h-4 bg-red-500 text-white rounded-full text-[8px]">
                  {certRequests.filter(r => r.status === 'pending').length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {/* Filters Bar */}
        <div className="flex flex-wrap gap-4 mb-6">
          {activeTab === 'users' && (
            <div className="flex items-center gap-2 bg-white border border-[#141414] p-2 px-4 shadow-[2px_2px_0px_#141414]">
              <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Profile:</span>
              <select 
                value={roleFilter} 
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="bg-transparent text-[10px] font-black uppercase outline-none"
              >
                <option value="all">All Accounts</option>
                <option value="admin">Admins Only</option>
                <option value="enrolled">Enrolled Users</option>
                <option value="registered">Registered Accounts</option>
              </select>
            </div>
          )}

          {activeTab === 'enrollments' && (
            <>
              <div className="flex items-center gap-2 bg-white border border-[#141414] p-2 px-4 shadow-[2px_2px_0px_#141414]">
                <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Category:</span>
                <select 
                  value={categoryFilter} 
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-black uppercase outline-none"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-2 bg-white border border-[#141414] p-2 px-4 shadow-[2px_2px_0px_#141414]">
                <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Module:</span>
                <select 
                  value={moduleFilter} 
                  onChange={(e) => setModuleFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-black uppercase outline-none max-w-[200px]"
                >
                  <option value="All">All Modules</option>
                  {MODULES
                    .filter(m => categoryFilter === 'All' || m.category === categoryFilter)
                    .map(m => <option key={m.id} value={m.id}>{m.title}</option>)
                  }
                </select>
              </div>
            </>
          )}
        </div>
        {/* Search & Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="md:col-span-1 bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_#141414]">
            <div className="text-[10px] font-bold text-[#141414]/40 uppercase tracking-widest italic font-serif mb-2">Total Users</div>
            <div className="text-4xl font-black tabular-nums">{users.length}</div>
          </div>
          <div className="md:col-span-1 bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_#141414]">
            <div className="text-[10px] font-bold text-[#141414]/40 uppercase tracking-widest italic font-serif mb-2">Active Sessions</div>
            <div className="text-4xl font-black tabular-nums text-green-600">{activeUsers.length}</div>
          </div>
          <div className="md:col-span-1 bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_#141414]">
            <div className="text-[10px] font-bold text-[#141414]/40 uppercase tracking-widest italic font-serif mb-2">Cert Pending</div>
            <div className="text-4xl font-black tabular-nums text-red-600">{certRequests.filter(r => r.status === 'pending').length}</div>
          </div>
          <div className="md:col-span-1 bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_#141414] flex flex-col justify-center">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/20" />
                <input 
                  type="text"
                  placeholder="SEARCH USERS..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#141414]/5 border-none p-3 pl-10 text-[10px] font-black uppercase outline-none focus:bg-[#141414]/10 transition-all"
                />
             </div>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="bg-white border border-[#141414] shadow-[8px_8px_0px_#141414] overflow-hidden">
          {isLoading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-4">
              <RefreshCw className="w-8 h-8 animate-spin text-[#141414]/20" />
              <p className="text-[10px] font-black uppercase tracking-widest">Hydrating Dashboard...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-bottom border-[#141414] bg-[#141414]/5">
                    {activeTab === 'users' && (
                      <>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">User Profile</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Institution</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Role</th>
                        <th className="p-4 text-right text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Actions</th>
                      </>
                    )}
                    {activeTab === 'enrollments' && (
                      <>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Module Title</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Student</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Assessment</th>
                        <th className="p-4 text-right text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Enrolled At</th>
                      </>
                    )}
                    {activeTab === 'active' && (
                      <>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">User</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Current Module</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Last Movement</th>
                        <th className="p-4 text-right text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Status</th>
                      </>
                    )}
                    {activeTab === 'certificates' && (
                      <>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Module Requested</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Student Info</th>
                        <th className="p-4 text-left text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Status</th>
                        <th className="p-4 text-right text-[11px] font-serif italic opacity-50 uppercase tracking-widest">Approval</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141414]">
                  {activeTab === 'automation' && (
                    <tr>
                      <td colSpan={4} className="p-0">
                        <div className="py-20 flex flex-col items-center text-center bg-[#F5F2ED]/30">
                          <div className="w-24 h-24 bg-[#BF8B2E]/10 rounded-full flex items-center justify-center mb-8 border border-[#BF8B2E]/20">
                            <Award className="w-12 h-12 text-[#BF8B2E]" />
                          </div>
                          <h3 className="text-3xl font-black text-[#141414] mb-4 uppercase tracking-tighter">Certificate Batch Processor</h3>
                          <p className="text-sm text-[#141414]/60 max-w-xl mx-auto mb-10 font-medium">
                            Execute architectural certification drops. This tool generates high-fidelity, 
                            professional PDFs from CSV data records using the institutional ISOVIST template.
                          </p>
                          <div className="flex gap-4">
                            <a 
                              href="/certificate_generator.html" 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="px-10 py-5 bg-[#141414] text-white rounded-sm font-black uppercase tracking-widest text-[11px] hover:bg-black transition-all shadow-xl flex items-center gap-3"
                            >
                              <ExternalLink className="w-4 h-4" />
                              Launch Generator
                            </a>
                          </div>
                          <div className="mt-12 pt-8 border-t border-[#141414]/5 w-full max-w-lg">
                            <p className="text-[10px] font-bold text-[#141414]/30 uppercase tracking-[0.2em]">Required Schema: Name, Enrollment, Module, Date</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                  {activeTab === 'users' && filteredUsers.map(user => (
                    <tr key={user.uid} className="hover:bg-[#141414] hover:text-white transition-all group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#141414]/10 rounded-full flex items-center justify-center font-black group-hover:bg-white/10">
                            {user.name?.[0] || '?'}
                          </div>
                          <div>
                            <div className="text-[12px] font-black uppercase tracking-tight">{user.name}</div>
                            <div className="text-[10px] opacity-50 font-mono italic">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-[10px] font-black uppercase opacity-60 flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {user.instituteName || 'Not Provided'}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded-sm border ${
                          user.role === 'admin' ? 'border-red-500 text-red-500 bg-red-500/5' : 'border-[#141414]/30 text-[#141414]/60'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleToggleAdmin(user.uid, user.role)}
                          className={`p-2 rounded-sm transition-all ${
                            user.role === 'admin' ? 'text-red-500 hover:bg-red-500 hover:text-white' : 'text-[#141414] hover:bg-[#141414] hover:text-white group-hover:bg-white group-hover:text-[#141414]'
                          }`}
                          title={user.role === 'admin' ? 'Remove Admin Access' : 'Assign Admin Access'}
                        >
                          {user.role === 'admin' ? <ShieldAlert className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'enrollments' && filteredEnrollments.map((en, idx) => (
                    <tr key={idx} className="hover:bg-[#141414] hover:text-white transition-all">
                      <td className="p-4">
                        <div className="text-[12px] font-black uppercase tracking-tight">Module: {en.moduleId}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-[10px] font-black uppercase">{en.userName}</div>
                        <div className="text-[8px] opacity-50 font-mono italic">{en.userEmail}</div>
                      </td>
                      <td className="p-4">
                         <div className="text-[12px] font-black tabular-nums">{en.assessmentMark || 0}%</div>
                      </td>
                      <td className="p-4 text-right font-mono text-[10px]">
                        {new Date(en.enrolledAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'active' && activeUsers.map(user => (
                    <tr key={user.uid} className="hover:bg-[#141414] hover:text-white transition-all">
                      <td className="p-4">
                        <div className="text-[10px] font-black uppercase">{user.name}</div>
                        <div className="text-[8px] opacity-50 font-mono italic">{user.email}</div>
                      </td>
                      <td className="p-4">
                        <div className="px-2 py-1 bg-[#141414]/5 rounded-sm inline-block text-[8px] font-black uppercase text-[#141414] border border-[#141414]/10 group-hover:bg-white/10 group-hover:text-white">
                           {user.currentModule || 'BROWZING'}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-[10px]">
                        {user.lastActive?.toDate ? new Date(user.lastActive.toDate()).toLocaleTimeString() : 'Recently'}
                      </td>
                      <td className="p-4 text-right">
                         <div className="flex items-center justify-end gap-2">
                           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]" />
                           <span className="text-[8px] font-black uppercase tracking-widest text-green-500">LIVE</span>
                         </div>
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'certificates' && certRequests.map(req => {
                    const studentEnrollment = enrollments.find(e => e.userId === req.userId && e.moduleId === req.moduleId);
                    const score = studentEnrollment?.assessmentMark || 0;
                    
                    return (
                      <tr key={req.id} className="hover:bg-[#141414] hover:text-white transition-all">
                        <td className="p-4">
                          <div className="text-[12px] font-black uppercase tracking-tight">{req.moduleTitle}</div>
                          <div className="text-[8px] font-mono italic opacity-50 uppercase tracking-widest">ID: {req.moduleId}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-[10px] font-black uppercase">{req.userName}</div>
                          <div className="text-[8px] opacity-50 font-mono italic">{req.userEmail}</div>
                          <div className="mt-1 flex items-center gap-2">
                             <Award className="w-3 h-3 text-yellow-500" />
                             <span className="text-[10px] font-black text-yellow-500">SCORE: {score}%</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded-sm border ${
                            req.status === 'approved' ? 'border-green-500 text-green-500' : 
                            req.status === 'rejected' ? 'border-red-500 text-red-500' : 'border-yellow-500 text-yellow-500'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                      <td className="p-4 text-right">
                        {req.status === 'pending' ? (
                          <div className="flex justify-end gap-3">
                            <button 
                              onClick={() => handleApproveCert(req)}
                              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-sm transition-all shadow-sm group/btn"
                              title="Deploy Certificate"
                            >
                              <Award className="w-3.5 h-3.5" />
                              <span className="text-[9px] font-black uppercase tracking-widest">DEPLOY</span>
                            </button>
                            <button 
                              onClick={() => handleRejectCert(req.id!)}
                              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-sm transition-all shadow-sm group/btn"
                              title="Reject Request"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span className="text-[9px] font-black uppercase tracking-widest">Decline</span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-[8px] font-black uppercase tracking-widest opacity-40">
                            PROCESSED AT {req.approvedAt ? new Date(req.approvedAt.toDate()).toLocaleDateString() : 'N/A'}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                  
                  {activeTab === 'users' && filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-20 text-center font-serif italic text-[#141414]/40">Zero agents matched your lookup criteria.</td>
                    </tr>
                  )}

                  {activeTab === 'certificates' && certRequests.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-20 text-center font-serif italic text-[#141414]/40">The certificate vault is currently balanced. No pending actions.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      
      {/* Detail Footer */}
      <div className="max-w-7xl mx-auto p-8 border-t border-[#141414]/10 mt-12 flex justify-between items-center opacity-30 pointer-events-none grayscale">
          <div className="text-[10px] font-black uppercase tracking-widest">System Integrity: 100%</div>
          <div className="text-[10px] font-black uppercase tracking-widest">Secure Admin Portal Access Enabled</div>
          <div className="text-[10px] font-black uppercase tracking-widest">v4.2.0-ADMIN-ISOVIST</div>
      </div>
    </div>
  );
};

export default AdminPortal;
