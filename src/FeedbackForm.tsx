import React, { useState } from 'react';
import { X, MessageSquare, Star, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface FeedbackFormProps {
  moduleTitle: string;
  onClose: () => void;
  onSubmit: (feedback: { 
    contentQuality: number; 
    learningInterface: number; 
    assessmentStyle: number; 
    userInterface: number; 
    comment: string 
  }) => Promise<void> | void;
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ moduleTitle, onClose, onSubmit }) => {
  const [ratings, setRatings] = useState({
    contentQuality: 0,
    learningInterface: 0,
    assessmentStyle: 0,
    userInterface: 0
  });
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasZeroRating = Object.values(ratings).some(r => r === 0);
    if (hasZeroRating) {
      setError('Please provide ratings for all categories.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({ ...ratings, comment });
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const RatingStars = ({ label, value, onChange }: { label: string, value: number, onChange: (val: number) => void }) => (
    <div className="mb-6 text-left">
      <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-3">{label}</label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <motion.button
            key={star}
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(star)}
            className="p-1 transition-colors"
          >
            <Star 
              className={`w-6 h-6 ${value >= star ? 'fill-[#A9B388] text-[#A9B388]' : 'text-[#3C3633]/10 dark:text-[#F5F2ED]/10'}`} 
            />
          </motion.button>
        ))}
      </div>
    </div>
  );

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-[#FAF9F6] dark:bg-[#242424] w-full max-w-md p-12 rounded-sm shadow-2xl relative z-10 text-center border border-[#3C3633]/5 dark:border-[#F5F2ED]/5"
        >
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 bg-[#A9B388] rounded-sm flex items-center justify-center mx-auto mb-8 shadow-lg"
          >
            <CheckCircle className="text-[#3C3633] w-10 h-10" />
          </motion.div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] mb-4">Thank You!</h2>
          <p className="text-[10px] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-black uppercase tracking-widest">Your feedback helps us grow.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 40 }}
        className="bg-[#FAF9F6] dark:bg-[#1A1A1A] w-full max-w-lg p-10 rounded-sm shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto custom-scrollbar border border-[#3C3633]/5 dark:border-[#F5F2ED]/5"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-[#3C3633]/5 dark:hover:bg-[#F5F2ED]/5 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-[#3C3633] dark:text-[#F5F2ED]" />
        </button>

        <div className="mb-10">
          <div className="w-14 h-14 bg-[#3C3633] dark:bg-[#A9B388] rounded-sm flex items-center justify-center mb-6 shadow-lg">
            <MessageSquare className="text-[#F5F2ED] dark:text-[#3C3633] w-7 h-7" />
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED]">Module Feedback</h2>
          <p className="text-[10px] text-[#A9B388] font-black uppercase tracking-widest mt-2">{moduleTitle}</p>
        </div>

        {error && (
          <div className="mb-8 p-5 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-sm flex items-start gap-4">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <RatingStars 
              label="Content Quality" 
              value={ratings.contentQuality} 
              onChange={(val) => setRatings(prev => ({ ...prev, contentQuality: val }))} 
            />
            <RatingStars 
              label="Learning Interface" 
              value={ratings.learningInterface} 
              onChange={(val) => setRatings(prev => ({ ...prev, learningInterface: val }))} 
            />
            <RatingStars 
              label="Assessment Style" 
              value={ratings.assessmentStyle} 
              onChange={(val) => setRatings(prev => ({ ...prev, assessmentStyle: val }))} 
            />
            <RatingStars 
              label="User Interface" 
              value={ratings.userInterface} 
              onChange={(val) => setRatings(prev => ({ ...prev, userInterface: val }))} 
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-3">Your Thoughts (Optional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-6 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 focus:border-[#3C3633] dark:focus:border-[#A9B388] outline-none transition-all text-sm rounded-sm min-h-[120px] resize-none font-medium text-[#3C3633] dark:text-[#F5F2ED]"
              placeholder="Tell us what you loved or what we can improve..."
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#3C3633] dark:bg-[#A9B388] text-[#F5F2ED] dark:text-[#3C3633] py-5 rounded-sm font-black uppercase tracking-widest hover:bg-[#524B47] dark:hover:bg-[#98a377] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-[#F5F2ED]/30 border-t-[#F5F2ED] dark:border-[#3C3633]/30 dark:border-t-[#3C3633] rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Submit Feedback
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default FeedbackForm;
