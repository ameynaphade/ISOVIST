import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Folder, 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  Trash2, 
  ExternalLink, 
  Plus, 
  Search, 
  ChevronRight, 
  ChevronLeft, 
  Upload, 
  ArrowLeft, 
  CloudRain, 
  RefreshCw, 
  Check, 
  AlertTriangle,
  Download,
  Info,
  Layers,
  Award
} from 'lucide-react';
import { auth, getCachedAccessToken, setCachedAccessToken, googleProvider } from '../firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  thumbnailLink?: string;
}

interface DriveWorkspaceProps {
  userEnrollments: any[];
  userCertificates?: any[];
  studyHours?: number;
}

export default function DriveWorkspace({ userEnrollments, userCertificates = [], studyHours = 0 }: DriveWorkspaceProps) {
  const [accessToken, setAccessToken] = useState<string | null>(getCachedAccessToken());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Drive Navigation State
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [folderPath, setFolderPath] = useState<{ id: string; name: string }[]>([{ id: 'root', name: 'My Drive' }]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Action Modals State
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<DriveFile | null>(null);
  const [dragActive, setDragActive] = useState(false);
  
  // Backup State
  const [backupSuccess, setBackupSuccess] = useState<string | null>(null);
  const [backingUp, setBackingUp] = useState(false);
  const [selectedFilePreview, setSelectedFilePreview] = useState<DriveFile | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with parent's in-memory token
  useEffect(() => {
    const token = getCachedAccessToken();
    if (token) setAccessToken(token);
  }, []);

  // Fetch files in current directory
  const fetchFiles = async (folderId: string) => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      let q = `'${folderId}' in parents and trashed = false`;
      if (searchQuery) {
        q += ` and name contains '${searchQuery}'`;
      }
      
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,mimeType,size,createdTime,thumbnailLink)&orderBy=folder,name&pageSize=100`;
      
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          setAccessToken(null);
          setCachedAccessToken(null);
          throw new Error('Google Drive session expired. Please reconnect.');
        }
        throw new Error(`Failed to load Google Drive directory: ${response.statusText}`);
      }
      
      const data = await response.json();
      setFiles(data.files || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error communicating with Google Drive');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchFiles(currentFolderId);
    }
  }, [accessToken, currentFolderId, searchQuery]);

  // Connect Google Drive Authentication
  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
        setCachedAccessToken(credential.accessToken);
      } else {
        throw new Error('Failed to resolve authenticated access credentials.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError('Google Drive connection was interrupted. Please retry.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setAccessToken(null);
    setCachedAccessToken(null);
    setFiles([]);
    setFolderPath([{ id: 'root', name: 'My Drive' }]);
    setCurrentFolderId('root');
  };

  // Folder management
  const handleNavigateFolder = (folderId: string, folderName: string) => {
    const parentIndex = folderPath.findIndex(f => f.id === folderId);
    if (parentIndex !== -1) {
      // Exist in breadcrumbs, slice forward
      setFolderPath(prev => prev.slice(0, parentIndex + 1));
    } else {
      setFolderPath(prev => [...prev, { id: folderId, name: folderName }]);
    }
    setCurrentFolderId(folderId);
    setSelectedFilePreview(null);
    setPreviewContent(null);
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !accessToken) return;
    setLoading(true);
    try {
      const response = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newFolderName.trim(),
          mimeType: 'application/vnd.google-apps.folder',
          parents: [currentFolderId === 'root' ? 'root' : currentFolderId]
        })
      });

      if (!response.ok) throw new Error('Could not create folder on Google Drive');
      
      setNewFolderName('');
      setShowCreateFolder(false);
      fetchFiles(currentFolderId);
    } catch (err: any) {
      setError(err.message || 'Error creating folder');
    } finally {
      setLoading(false);
    }
  };

  // Upload file (supporting both native input and HTML drag-and-drop)
  const handleFileUpload = async (file: File) => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const metadata = {
        name: file.name,
        parents: [currentFolderId]
      };
      
      const formData = new FormData();
      formData.append(
        'metadata',
        new Blob([JSON.stringify(metadata)], { type: 'application/json' })
      );
      formData.append('file', file);
      
      const response = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`
          },
          body: formData
        }
      );
      
      if (!response.ok) throw new Error(`Upload failed: ${response.statusText}`);
      
      fetchFiles(currentFolderId);
    } catch (err: any) {
      setError(err.message || 'Error occurred during file upload.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await handleFileUpload(file);
    }
  };

  const selectFilesManually = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await handleFileUpload(file);
    }
  };

  // DESTRUCTIVE: Delete file with User Confirmation (MANDATORY)
  const handleDeleteConfirm = async () => {
    if (!confirmDeleteFile || !accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${confirmDeleteFile.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!response.ok) throw new Error('Could not delete requested file');
      
      setConfirmDeleteFile(null);
      fetchFiles(currentFolderId);
    } catch (err: any) {
      setError(err.message || 'Error occurred while deleting file.');
    } finally {
      setLoading(false);
    }
  };

  // Preview or read small content
  const handlePreviewFile = async (file: DriveFile) => {
    if (!accessToken) return;
    setSelectedFilePreview(file);
    setPreviewContent(null);
    
    if (file.mimeType.startsWith('text/') || file.mimeType.includes('json') || file.mimeType.includes('markdown')) {
      setLoadingPreview(true);
      try {
        const response = await fetch(`https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (response.ok) {
          const text = await response.text();
          setPreviewContent(text.substring(0, 10000)); // limit 10k draft text
        }
      } catch (err) {
        console.error('Failed to preview content', err);
      } finally {
        setLoadingPreview(false);
      }
    }
  };

  // Save/Backup active course work and certifications report to Google Drive
  const handleBackupReports = async () => {
    if (!accessToken) return;
    setBackingUp(true);
    setBackupSuccess(null);
    setError(null);
    
    try {
      // Find or create 'Veridian Hub' workspace directory
      let folderId = 'root';
      const searchRes = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent("name = 'Veridian Hub Reports' and mimeType = 'application/vnd.google-apps.folder' and trashed = false")}&fields=files(id)`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.files && searchData.files.length > 0) {
          folderId = searchData.files[0].id;
        } else {
          // create it
          const createFolderRes = await fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              name: 'Veridian Hub Reports',
              mimeType: 'application/vnd.google-apps.folder',
              parents: ['root']
            })
          });
          if (createFolderRes.ok) {
            const folderData = await createFolderRes.json();
            folderId = folderData.id;
          }
        }
      }

      // Generate dynamic architectural curriculum and workspace JSON report
      const backupReport = {
        app: 'Veridian Hub',
        timestamp: new Date().toISOString(),
        student: auth.currentUser?.displayName || 'Veridian Scholar',
        email: auth.currentUser?.email || '',
        studyHoursRecorded: studyHours,
        totalEnrolledCourses: userEnrollments.length,
        courses: userEnrollments.map(e => ({
          title: e.moduleTitle,
          status: 'Enrolled',
          enrollmentId: e.enrollmentId,
          enrolledAt: e.enrolledAt
        })),
        certificates: userCertificates.map(c => ({
          title: c.moduleTitle,
          issuedAt: c.issuedAt,
          certificateId: c.certificateId
        }))
      };

      const fileBlob = new Blob([JSON.stringify(backupReport, null, 2)], { type: 'application/json' });
      const filename = `Veridian_Workspace_Backup_${new Date().toISOString().split('T')[0]}.json`;

      const metadata = {
        name: filename,
        parents: [folderId]
      };
      
      const formData = new FormData();
      formData.append(
        'metadata',
        new Blob([JSON.stringify(metadata)], { type: 'application/json' })
      );
      formData.append('file', fileBlob, filename);
      
      const uploadResponse = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
          body: formData
        }
      );

      if (!uploadResponse.ok) throw new Error('Failed backing up Workspace file to Google Drive.');
      
      setBackupSuccess(filename);
      fetchFiles(currentFolderId);
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving backup report.');
    } finally {
      setBackingUp(false);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return <Folder className="w-6 h-6 text-[#A9B388]" />;
    }
    if (mimeType.startsWith('image/')) {
      return <ImageIcon className="w-6 h-6 text-blue-400" />;
    }
    if (mimeType.includes('json') || mimeType.includes('javascript') || mimeType.includes('typescript')) {
      return <FileCode className="w-6 h-6 text-purple-400" />;
    }
    return <FileText className="w-6 h-6 text-gray-400" />;
  };

  const formatSize = (bytesStr?: string) => {
    if (!bytesStr) return '--';
    const bytes = parseInt(bytesStr);
    if (isNaN(bytes)) return '--';
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      {/* Non-authorized Status Frame */}
      {!accessToken ? (
        <div className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm text-center max-w-2xl mx-auto my-12">
          <Layers className="w-16 h-16 text-[#A9B388] mx-auto mb-6" />
          <h2 className="text-3xl font-display font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED] mb-3">Google Drive Workspace</h2>
          <p className="text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-8 max-w-md mx-auto">
            Enable Google Drive support to back up study progress, store customized architectural calculator drawings, and upload design worksheets directly to your private Drive.
          </p>

          <button 
            onClick={handleConnect}
            disabled={loading}
            className="gsi-material-button mx-auto hover:grayscale-[10%] active:opacity-90 max-w-sm rounded p-0.5 border border-[#3C3633]/10"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper flex items-center gap-4 bg-[#F5F2ED] hover:bg-[#FAF9F6] text-[#3C3633] font-bold p-3 rounded-sm transition-all">
              <div className="gsi-material-button-icon bg-white p-1 rounded-sm shadow-sm flex items-center justify-center">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents text-sm">Sign in with Google Drive</span>
            </div>
          </button>
          
          {loading && (
            <div className="mt-4 text-xs font-mono text-[#A9B388] animate-pulse flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Google Workspace authorizations...
            </div>
          )}
        </div>
      ) : (
        /* Connected Workspace Panel */
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-[#3C3633]/15 dark:border-[#F5F2ED]/10">
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Workspace Vault Activated</p>
                </div>
                <h1 className="text-3xl font-display font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] mt-1">Google Drive</h1>
              </div>
              
              <div className="flex flex-wrap gap-4 items-center">
                <button 
                  onClick={handleBackupReports}
                  disabled={backingUp}
                  className="px-4 py-2 border border-[#A9B388] hover:bg-[#A9B388] hover:text-[#F5F2ED] text-[#A9B388] font-black uppercase tracking-widest text-xs transition-colors rounded-sm flex items-center gap-2"
                >
                  {backingUp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Award className="w-3.5 h-3.5" />}
                  {backingUp ? 'Synching...' : 'Back Up Academic Report'}
                </button>
                
                <button 
                  onClick={handleDisconnect}
                  className="px-4 py-2 border border-[#3C3633]/20 dark:border-[#F5F2ED]/20 text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:text-[#3C3633] dark:hover:text-[#F5F2ED] font-black uppercase tracking-widest text-xs transition-colors rounded-sm"
                >
                  Disconnect Workspace
                </button>
              </div>
            </div>

            {/* Error Notification Banner */}
            {error && (
              <div className="my-4 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-l-4 border-red-500 rounded-sm flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div className="text-xs font-medium">
                  <p className="font-extrabold uppercase">Drive Workspace Notification</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Backup Success Banner */}
            {backupSuccess && (
              <div className="my-4 p-4 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-l-4 border-green-500 rounded-sm flex items-start gap-3">
                <Check className="w-5 h-5 shrink-0" />
                <div className="text-xs font-medium">
                  <p className="font-extrabold uppercase">Backup Created Successfully</p>
                  <p className="mt-1">Saved <span className="font-mono bg-green-100 dark:bg-green-900/30 px-1 py-0.5 rounded text-[11px]">{backupSuccess}</span> under 'Veridian Hub Reports' folder in your Google Drive!</p>
                </div>
              </div>
            )}

            {/* Breadcrumbs Navigation */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono py-4 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 mb-6 text-[#3C3633]/60 dark:text-[#F5F2ED]/60">
              {folderPath.map((folder, index) => (
                <React.Fragment key={folder.id}>
                  {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#3C3633]/30" />}
                  <button 
                    onClick={() => handleNavigateFolder(folder.id, folder.name)}
                    className={`hover:text-[#A9B388] transition-colors focus:outline-none ${index === folderPath.length - 1 ? 'font-black text-[#A9B388]' : ''}`}
                  >
                    {folder.name}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* Workspace Explorer Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/30" />
                <input 
                  type="text"
                  placeholder="Search in folder..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-[#F5F2ED]/60 dark:bg-[#1A1A1A] border-none outline-none text-xs rounded-sm focus:ring-1 ring-[#A9B388] transition-all placeholder:text-[#3C3633]/30"
                />
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowCreateFolder(true)}
                  className="px-3.5 py-2 border border-[#3C3633]/15 dark:border-[#F5F2ED]/10 text-[#3C3633] dark:text-[#F5F2ED] hover:bg-[#3C3633] hover:text-[#F5F2ED] font-black uppercase tracking-widest text-[10px] rounded-sm transition-all flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Folder
                </button>
                
                <button 
                  onClick={selectFilesManually}
                  className="px-3.5 py-2 bg-[#3C3633] text-[#F5F2ED] hover:bg-[#524B47] dark:bg-[#000000] dark:hover:bg-white/5 font-black uppercase tracking-widest text-[10px] rounded-sm transition-all flex items-center gap-2 border dark:border-[#F5F2ED]/10"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Document
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
              </div>
            </div>

            {/* Folder creation box */}
            <AnimatePresence>
              {showCreateFolder && (
                <motion.form 
                  onSubmit={handleCreateFolder}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 border border-[#A9B388]/30 bg-[#FAF9F6] dark:bg-[#1C1C1C] rounded-sm flex items-center gap-4 overflow-hidden"
                >
                  <Folder className="w-5 h-5 text-[#A9B388] shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Enter folder matching category..."
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    required
                    maxLength={100}
                    className="flex-1 bg-transparent border-b border-[#3C3633]/20 dark:border-[#F5F2ED]/20 pb-1 text-xs font-bold outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                  />
                  <div className="flex gap-2 shrink-0">
                    <button 
                      type="submit" 
                      className="px-3 py-1.5 bg-[#A9B388] text-white font-black text-[9px] uppercase tracking-wider rounded"
                    >
                      Create
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setShowCreateFolder(false)}
                      className="px-3 py-1.5 hover:bg-[#3C3633]/5 text-[#3C3633]/60 dark:text-[#F5F2ED]/60 font-black text-[9px] uppercase tracking-wider rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Drag & Drop Area */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`p-6 border-2 border-dashed rounded-sm text-center transition-all cursor-pointer mb-6 ${
                dragActive 
                ? 'border-[#A9B388] bg-[#A9B388]/5' 
                : 'border-[#3C3633]/10 dark:border-[#F5F2ED]/10 hover:border-[#A9B388]/40'
              }`}
              onClick={selectFilesManually}
            >
              <Upload className={`w-8 h-8 mx-auto mb-2 transition-transform duration-300 ${dragActive ? 'scale-110 text-[#A9B388]' : 'text-[#3C3633]/30'}`} />
              <p className="text-xs font-bold text-[#3C3633]/80 dark:text-[#F5F2ED]/90">Drag & drop workspace drawings or PDF here, or click to upload</p>
              <p className="text-[9px] font-mono text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mt-1 uppercase">Supports structural blueprints, calculation reports, and certification files</p>
            </div>

            {/* File Table / Explorer Grid */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#3C3633]/15 pb-2 text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">
                    <th className="py-3 pr-2">File Name</th>
                    <th className="py-3 hidden md:table-cell">MimeType</th>
                    <th className="py-3 text-right">Size</th>
                    <th className="py-3 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-xs font-mono text-[#A9B388]/70 animate-pulse">
                        <RefreshCw className="w-5 h-5 mx-auto mb-2 animate-spin" /> Retrieving catalog folders...
                      </td>
                    </tr>
                  ) : files.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-xs text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-mono">
                        This workspace folder is completely empty. Upload files or synch academic progress!
                      </td>
                    </tr>
                  ) : (
                    files.map((file) => (
                      <tr 
                        key={file.id}
                        className="border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:bg-[#F5F2ED]/25 dark:hover:bg-[#F5F2ED]/5 transition-colors text-xs font-bold"
                      >
                        <td className="py-4 pr-2 flex items-center gap-3">
                          {getFileIcon(file.mimeType)}
                          {file.mimeType === 'application/vnd.google-apps.folder' ? (
                            <button 
                              onClick={() => handleNavigateFolder(file.id, file.name)}
                              className="hover:text-[#A9B388] text-left transition-colors font-black focus:outline-none"
                            >
                              {file.name}
                            </button>
                          ) : (
                            <button 
                              onClick={() => handlePreviewFile(file)}
                              className="hover:text-[#A9B388] text-left transition-colors font-medium focus:outline-none"
                            >
                              {file.name}
                            </button>
                          )}
                        </td>
                        <td className="py-4 hidden md:table-cell font-mono text-[10px] text-[#3C3633]/50 dark:text-[#F5F2ED]/50">
                          {file.mimeType.replace('application/', '').replace('vnd.google-apps.', '')}
                        </td>
                        <td className="py-4 text-right font-mono text-[11px] text-[#3C3633]/50 dark:text-[#F5F2ED]/50">
                          {formatSize(file.size)}
                        </td>
                        <td className="py-4 text-right pr-2">
                          <div className="flex gap-3 justify-end">
                            {file.mimeType !== 'application/vnd.google-apps.folder' && (
                              <a 
                                href={`https://drive.google.com/open?id=${file.id}`} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors text-[#A9B388]"
                                title="Open in Google Drive"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            
                            <button 
                              onClick={() => setConfirmDeleteFile(file)}
                              className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded text-red-500 hover:text-red-700 transition-colors focus:outline-none"
                              title="Delete file"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Real-time file previewer */}
            {selectedFilePreview && (
              <div className="mt-8 p-6 bg-neutral-50 dark:bg-neutral-900/40 rounded-sm border border-neutral-200/50 dark:border-neutral-800/50 relative">
                <button 
                  onClick={() => setSelectedFilePreview(null)}
                  className="absolute top-4 right-4 text-xs font-mono text-neutral-400 hover:text-[#3C3633] dark:hover:text-[#F5F2ED] transition-colors uppercase border border-neutral-200 dark:border-neutral-800 px-2.5 py-1 rounded"
                >
                  Close Preview
                </button>
                
                <div className="flex items-center gap-3 mb-4">
                  {getFileIcon(selectedFilePreview.mimeType)}
                  <div>
                    <h3 className="font-black text-xs uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED]">{selectedFilePreview.name}</h3>
                    <p className="text-[10px] font-mono text-neutral-400 mt-0.5">Google Object ID: {selectedFilePreview.id}</p>
                  </div>
                </div>

                {loadingPreview ? (
                  <div className="p-12 text-center text-xs font-mono text-neutral-400 animate-pulse">
                    <RefreshCw className="w-4 h-4 mx-auto mb-2 animate-spin text-[#A9B388]" /> Retrieving file payload...
                  </div>
                ) : previewContent ? (
                  <pre className="p-4 bg-white dark:bg-[#1A1A1A] border border-neutral-150 dark:border-neutral-800 overflow-x-auto rounded-sm font-mono text-[10px] whitespace-pre-wrap max-h-80 leading-relaxed text-[#3C3633] dark:text-[#F5F2ED]">
                    {previewContent}
                  </pre>
                ) : (
                  <div className="p-6 text-center text-xs text-neutral-400">
                    <p>Direct preview is unavailable for this content type on the client.</p>
                    <a 
                      href={`https://drive.google.com/open?id=${selectedFilePreview.id}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 text-xs text-[#A9B388] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open fully in Google Workspace
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MANDATORY USER CONFIRMATION MODAL FOR DESTRUCTIVE ACTIONS */}
      <AnimatePresence>
        {confirmDeleteFile && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-[#242424] p-8 max-w-md w-full border border-red-500/20 shadow-2xl rounded-sm"
            >
              <div className="flex gap-4 items-start text-red-600 mb-6">
                <AlertTriangle className="w-10 h-10 shrink-0" />
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight text-[#3C3633] dark:text-[#F5F2ED]">Confirm File Deletion</h3>
                  <p className="text-xs text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mt-1 uppercase tracking-wider font-mono">Destructive Drive Action</p>
                </div>
              </div>
              
              <div className="bg-red-50/50 dark:bg-red-950/10 p-4 border border-red-100 dark:border-red-950/20 rounded-sm mb-6">
                <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  Are you absolutely sure you want to permanently delete <span className="font-mono font-extrabold bg-red-100 dark:bg-red-900/30 px-1 py-0.5 rounded text-red-700 dark:text-red-300 text-[11px]">{confirmDeleteFile.name}</span> from your Google Drive storage?
                </p>
                <p className="text-[10px] font-mono text-red-500/80 mt-2 uppercase tracking-tight">★ This action cannot be undone and your files will be removed immediately.</p>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setConfirmDeleteFile(null)}
                  className="px-4 py-2 border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 font-black text-xs uppercase tracking-widest rounded-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-widest rounded-sm transition-colors shadow"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
