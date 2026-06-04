import { MessageSquare, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

export function Feedback() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-20 h-20 bg-pink-100 text-pink-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-pink-500/10"
        >
          <MessageSquare size={40} />
        </motion.div>
        <h1 className="text-4xl font-black mb-4">Share Feedback</h1>
        <p className="text-muted-foreground text-lg font-medium">Help us make Notes Hub better for everyone.</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 rounded-[3rem] border-pink-100"
      >
        {submitted ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send size={32} />
            </div>
            <h2 className="text-2xl font-bold">Thank You!</h2>
            <p className="text-muted-foreground font-medium">Your feedback has been received. We'll look into it soon.</p>
            <button 
              onClick={() => setSubmitted(false)}
              className="mt-6 text-pink-600 font-bold hover:underline"
            >
              Send another message
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Message Type</label>
              <div className="grid grid-cols-3 gap-3">
                {['Bug', 'Suggestion', 'Question'].map(type => (
                  <button key={type} className="py-3 bg-white border border-border rounded-2xl font-bold text-sm hover:border-pink-500 hover:text-pink-600 transition-all">
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Your Message</label>
              <textarea 
                rows={5}
                className="w-full bg-white border border-border rounded-3xl p-5 outline-none focus:ring-4 focus:ring-pink-500/10 focus:border-pink-500 transition-all font-medium"
                placeholder="Tell us what's on your mind..."
              />
            </div>
            <button 
              onClick={() => setSubmitted(true)}
              className="w-full py-4 bg-pink-600 text-white font-black rounded-2xl hover:bg-pink-700 transition-all shadow-xl shadow-pink-600/20 active:scale-95"
            >
              Submit Feedback
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
