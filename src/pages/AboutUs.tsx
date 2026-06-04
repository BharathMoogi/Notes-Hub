import { Info, Users, Heart, Target } from 'lucide-react';
import { motion } from 'framer-motion';

export function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-16">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-20 h-20 bg-slate-100 text-slate-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-slate-500/10"
        >
          <Info size={40} />
        </motion.div>
        <h1 className="text-4xl font-black mb-4">About Notes Hub</h1>
        <p className="text-muted-foreground text-lg font-medium">By students, for students.</p>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass p-10 md:p-16 rounded-[4rem] border-slate-100 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="relative space-y-8">
          <h2 className="text-2xl font-black">Our Mission</h2>
          <div className="space-y-6 text-muted-foreground text-lg font-medium leading-relaxed">
            <p>
              Notes Hub was born out of a simple idea: study materials should be shared, not stored. We wanted to create a platform where students from different universities could help each other succeed by sharing high-quality, verified notes.
            </p>
            <p>
              Today, we are a growing community of thousands of students dedicated to collaborative learning. Whether it's a complex engineering formula or a detailed history summary, we believe every piece of knowledge shared makes the learning journey easier for someone else.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
