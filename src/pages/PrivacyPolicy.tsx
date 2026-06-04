import { Shield, Lock, Eye, FileCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export function PrivacyPolicy() {
  const points = [
    { icon: Lock, title: "Data Protection", desc: "We use industry-standard encryption to keep your personal info safe." },
    { icon: Eye, title: "Transparency", desc: "We only collect data that helps improve your learning experience." },
    { icon: FileCheck, title: "Your Control", desc: "You have full control over your uploads and profile visibility." },
  ];

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 space-y-12">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/10"
        >
          <Shield size={40} />
        </motion.div>
        <h1 className="text-4xl font-black mb-4">Privacy Policy</h1>
        <p className="text-muted-foreground text-lg font-medium">Your trust is our priority.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {points.map((p, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-6 rounded-[2.5rem] border-white/60"
          >
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
              <p.icon size={24} />
            </div>
            <h3 className="font-bold text-sm mb-2">{p.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="prose prose-sm max-w-none glass p-8 md:p-12 rounded-[3rem] border-indigo-100"
      >
        <h2 className="text-xl font-black mb-4">Detailed Policy</h2>
        <div className="space-y-6 text-muted-foreground font-medium">
          <p>
            At Notes Hub, we are committed to protecting the privacy of our student community. This policy explains how we collect and use your information when you use our platform.
          </p>
          <h4 className="text-foreground font-bold">1. Information Collection</h4>
          <p>
            We collect basic account information like your name, email, and college to provide a personalized experience and verify your student status.
          </p>
          <h4 className="text-foreground font-bold">2. Usage of Content</h4>
          <p>
            The notes you upload are shared with other verified users. You remain the owner of your content and can remove it at any time.
          </p>
          <h4 className="text-foreground font-bold">3. Third Parties</h4>
          <p>
            We never sell your data to third parties. We only share information with services essential to running the platform (like Firebase for authentication).
          </p>
        </div>
      </motion.div>
    </div>
  );
}
