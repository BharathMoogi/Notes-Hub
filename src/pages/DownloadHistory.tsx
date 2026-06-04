import { History, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export function DownloadHistory() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-24 h-24 bg-orange-100 text-orange-600 rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-orange-500/10"
      >
        <History size={48} />
      </motion.div>
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-4xl font-black mb-4"
      >
        Download History
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-muted-foreground max-w-md text-lg font-medium"
      >
        Your personal library of downloaded materials is coming soon. Stay tuned for a smarter way to track your learning!
      </motion.p>

      <div className="mt-12 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 text-orange-500 font-bold uppercase tracking-widest text-[10px]">
          <Clock size={14} />
          Estimated Release: Soon
        </div>
      </div>
    </div>
  );
}
