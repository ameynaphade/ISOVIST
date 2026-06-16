import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export interface CalculationResult {
  moduleId: string;
  calculatorName: string;
  efficiency: number;
  inputs: { parameter: string; value: string; unit: string }[];
  results: { metric: string; value: string; remark: string }[];
  timestamp?: any;
}

export const saveCalculationResult = async (userId: string, data: CalculationResult) => {
  try {
    const resultsRef = collection(db, 'users', userId, 'calculationResults');
    await addDoc(resultsRef, {
      ...data,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error("Error saving calculation result:", error);
    throw error;
  }
};

export const fetchCalculationResults = async (userId: string) => {
  try {
    const resultsRef = collection(db, 'users', userId, 'calculationResults');
    const q = query(resultsRef, orderBy('timestamp', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as (CalculationResult & { id: string })[];
  } catch (error) {
    console.error("Error fetching calculation results:", error);
    return [];
  }
};
