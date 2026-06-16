import { 
  collection, 
  query, 
  getDocs, 
  updateDoc, 
  doc, 
  onSnapshot,
  orderBy,
  limit,
  Timestamp,
  where,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../firebase';

import { UserProfile } from '../types';
export type { UserProfile };

export const fetchAllUsers = async (): Promise<UserProfile[]> => {
  const usersCol = collection(db, 'users');
  const userSnapshot = await getDocs(usersCol);
  return userSnapshot.docs.map(doc => doc.data() as UserProfile);
};

export const updateUserRole = async (userId: string, role: 'user' | 'admin') => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { role, updatedAt: Timestamp.now() });
};

export const subscribeToActiveUsers = (callback: (users: UserProfile[]) => void) => {
  const usersCol = collection(db, 'users');
  // Consider users active if they were active in the last 15 minutes
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  
  const q = query(
    usersCol, 
    where('lastActive', '>=', fifteenMinutesAgo),
    orderBy('lastActive', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const activeUsers = snapshot.docs.map(doc => doc.data() as UserProfile);
    callback(activeUsers);
  }, (error) => {
    console.warn("Active users subscription error:", error);
  });
};

export const fetchAllEnrollmentsAcrossUsers = async () => {
  const users = await fetchAllUsers();
  const allEnrollments: any[] = [];
  
  for (const user of users) {
    const enrollmentsCol = collection(db, 'users', user.uid, 'enrollments');
    const enrollmentSnapshot = await getDocs(enrollmentsCol);
    enrollmentSnapshot.docs.forEach(doc => {
      allEnrollments.push({
        ...doc.data(),
        userEmail: user.email,
        userName: user.name,
        userId: user.uid
      });
    });
  }
  
  return allEnrollments;
};
