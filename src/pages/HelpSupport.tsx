import { HelpCircle, Mail, Globe, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function HelpSupport() {
  const contactOptions = [
    { icon: Mail, label: "Email Support", value: "support@noteshub.edu", color: "text-blue-600", bg: "bg-blue-50" },
    { icon: Globe, label: "Visit Help Center", value: "help.noteshub.edu", color: "text-emerald-600", bg: "bg-emerald-50" },
    { icon: MessageCircle, label: "Live Chat", value: "Available 10am - 6pm", color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 space-y-12">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-20 h-20 bg-cyan-100 text-cyan-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-cyan-500/10"
        >
          <HelpCircle size={40} />
        </motion.div>
        <h1 className="text-4xl font-black mb-4">Help & Support</h1>
        <p className="text-muted-foreground text-lg font-medium">We're here to help you succeed.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contactOptions.map((opt, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-6 rounded-[2.5rem] text-center border-white/60 hover:shadow-lg transition-all group"
          >
            <div className={`w-14 h-14 ${opt.bg} ${opt.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
              <opt.icon size={28} />
            </div>
            <h3 className="font-bold text-sm mb-1">{opt.label}</h3>
            <p className="text-xs text-muted-foreground font-medium">{opt.value}</p>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass p-8 rounded-[3rem] border-cyan-100"
      >
        <h2 className="text-xl font-black mb-6">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: "How do I download notes?", a: "Simply click on any note to view its details, then click the Download button." },
            { q: "Can I upload handwritten notes?", a: "Yes! As long as they are clear and readable in PDF or image format." },
            { q: "Is Notes Hub free?", a: "Yes, our mission is to keep study materials accessible for all students." }
          ].map((faq, i) => (
            <div key={i} className="p-5 bg-white/40 rounded-2xl border border-white/60">
              <h4 className="font-bold text-sm mb-2">{faq.q}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
