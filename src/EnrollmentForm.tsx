import React, { useState } from 'react';
import { X, User, Phone, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface EnrollmentFormProps {
  moduleTitle: string;
  onClose: () => void;
  onEnroll: (details: { 
    name: string; 
    mobile: string; 
    email: string;
    yearOfStudy: string;
    instituteName: string;
  }) => Promise<void> | void;
  error?: string | null;
}

const EnrollmentForm: React.FC<EnrollmentFormProps> = ({ moduleTitle, onClose, onEnroll, error: externalError }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    yearOfStudy: '',
    instituteName: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await onEnroll(formData);
    } catch (err: any) {
      console.error('Submission error:', err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = externalError || error;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-[#FAF9F6] dark:bg-[#1A1A1A] w-full max-w-md p-8 rounded-sm shadow-2xl relative z-10 border border-[#3C3633]/5 dark:border-[#F5F2ED]/5"
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-[#3C3633]/5 dark:hover:bg-[#F5F2ED]/5 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-[#3C3633] dark:text-[#F5F2ED]" />
        </button>

        <div className="mb-8">
          <div className="w-12 h-12 bg-[#3C3633] dark:bg-[#A9B388] rounded-sm flex items-center justify-center mb-4">
            <CheckCircle className="text-[#F5F2ED] dark:text-[#3C3633] w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED]">Enroll in Module</h2>
          <p className="text-xs text-[#3C3633]/60 dark:text-[#F5F2ED]/60 uppercase tracking-widest mt-1">{moduleTitle}</p>
        </div>

        {displayError && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-sm flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">{displayError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/50 dark:text-[#F5F2ED]/50 mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/30 dark:text-[#F5F2ED]/30" />
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm text-[#3C3633] dark:text-[#F5F2ED]"
                placeholder="Enter your full name"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/50 dark:text-[#F5F2ED]/50 mb-2">Mobile Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/30 dark:text-[#F5F2ED]/30" />
              <input
                required
                type="tel"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm text-[#3C3633] dark:text-[#F5F2ED]"
                placeholder="Enter your mobile number"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/50 dark:text-[#F5F2ED]/50 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3C3633]/30 dark:text-[#F5F2ED]/30" />
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm text-[#3C3633] dark:text-[#F5F2ED]"
                placeholder="Enter your email address"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/50 dark:text-[#F5F2ED]/50 mb-2">B.Arch. Year of Study</label>
            <div className="relative">
              <select
                required
                value={formData.yearOfStudy}
                onChange={(e) => setFormData({ ...formData, yearOfStudy: e.target.value })}
                className="w-full pl-4 pr-4 py-3 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm appearance-none text-[#3C3633] dark:text-[#F5F2ED]"
              >
                <option value="" disabled>Select your year of study</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="5th Year">5th Year</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/50 dark:text-[#F5F2ED]/50 mb-2">Institute Name</label>
            <div className="relative">
              <input
                required
                type="text"
                value={formData.instituteName}
                onChange={(e) => setFormData({ ...formData, instituteName: e.target.value })}
                className="w-full pl-4 pr-4 py-3 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm text-[#3C3633] dark:text-[#F5F2ED]"
                placeholder="Enter your institute name"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#3C3633] dark:bg-[#A9B388] text-[#F5F2ED] dark:text-[#3C3633] py-4 rounded-sm font-black uppercase tracking-widest hover:bg-[#524B47] dark:hover:bg-[#98a377] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xl"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#F5F2ED]/30 border-t-[#F5F2ED] dark:border-[#3C3633]/30 dark:border-t-[#3C3633] rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                'Confirm Enrollment'
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 p-4 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-sm">
          <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed">
            <span className="font-black">Note:</span> You can enroll in a maximum of 10 modules at a time. Each module must be completed within 4 weeks of enrollment.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default EnrollmentForm;
