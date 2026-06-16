export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  mobile?: string;
  instituteName?: string;
  role?: 'user' | 'admin';
  currentModule?: string;
  lastActive?: any;
  createdAt?: any;
  updatedAt?: any;
}

export interface Session {
  id: string;
  title: string;
  description: string;
  topics: string[];
  resources?: { name: string; url: string }[];
  videoUrl?: string;
  icon?: string;
  isAssessment?: boolean;
  assessmentUrl?: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  category: 'Design' | 'Materials' | 'Systems' | 'Theory';
  level?: 'Under Graduate' | 'Post Graduate' | 'Climate Zone Basics' | 'SYNAPSE';
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  image: string;
  hoverImage?: string;
  sidebarImage?: string;
  content: string[];
  sessions?: Session[];
  resources: { name: string; url: string }[];
  sdgs?: number[];
}

export type Category = Module['category'] | 'All';

export interface Enrollment {
  moduleId: string;
  enrolledAt: string; // ISO string
  studentDetails: {
    name: string;
    mobile: string;
    email: string;
    yearOfStudy: string;
    instituteName: string;
  };
  enrollmentId?: string;
  certificateGenerated?: boolean;
  certificateDate?: string;
  certificateStatus?: 'not_applied' | 'pending' | 'approved' | 'rejected';
}
