import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  onSnapshot,
  orderBy,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

export interface CertificateRequest {
  id?: string;
  userId: string;
  userName: string;
  userEmail: string;
  moduleId: string;
  moduleTitle: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: any;
  approvedAt?: any;
  rejectionReason?: string;
}

export const requestCertificate = async (data: Omit<CertificateRequest, 'status' | 'requestedAt'>) => {
  const requestsCol = collection(db, 'certificateRequests');
  
  // Check if request already exists
  const q = query(
    requestsCol, 
    where('userId', '==', data.userId), 
    where('moduleId', '==', data.moduleId)
  );
  const existing = await getDocs(q);
  
  if (!existing.empty) {
    const existingReq = existing.docs[0].data();
    if (existingReq.status !== 'rejected') {
      throw new Error('Certificate request already exists for this module.');
    }
  }

  return await addDoc(requestsCol, {
    ...data,
    status: 'pending',
    requestedAt: serverTimestamp()
  });
};

export const subscribeToCertificateRequests = (callback: (requests: CertificateRequest[]) => void) => {
  const requestsCol = collection(db, 'certificateRequests');
  const q = query(requestsCol, orderBy('requestedAt', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as CertificateRequest));
    callback(requests);
  }, (error) => {
    console.warn("Certificate requests subscription error:", error);
  });
};

export const approveCertificateRequest = async (requestId: string, userId: string, moduleId: string) => {
  const requestRef = doc(db, 'certificateRequests', requestId);
  const enrollmentRef = doc(db, 'users', userId, 'enrollments', moduleId);

  await updateDoc(requestRef, {
    status: 'approved',
    approvedAt: serverTimestamp()
  });

  await updateDoc(enrollmentRef, {
    certificateGenerated: true,
    certificateDate: Timestamp.now().toDate().toISOString()
  });
};

export const rejectCertificateRequest = async (requestId: string, reason: string) => {
  const requestRef = doc(db, 'certificateRequests', requestId);
  await updateDoc(requestRef, {
    status: 'rejected',
    rejectionReason: reason,
    updatedAt: serverTimestamp()
  });
};

export const fetchUserCertificateRequests = async (userId: string) => {
  const requestsCol = collection(db, 'certificateRequests');
  const q = query(requestsCol, where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CertificateRequest));
};
