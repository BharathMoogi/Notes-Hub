import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Users, Zap, Shield, Sparkles } from 'lucide-react';

export function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col items-center justify-center pt-16 md:pt-24 text-center px-4"
      >
        <motion.div 
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-100 text-green-700 text-sm font-bold mb-8 shadow-sm"
        >
          <Sparkles size={16} />
          <span>The #1 Platform for Student Collaboration</span>
        </motion.div>
        
        <motion.h1 
          variants={itemVariants}
          className="text-5xl md:text-8xl font-black tracking-tight mb-8 leading-[1.1]"
        >
          Elevate Your <br />
          <span className="text-gradient italic">Academic Journey.</span>
        </motion.h1>
        
        <motion.p 
          variants={itemVariants}
          className="text-lg md:text-2xl text-muted-foreground max-w-3xl mb-12 leading-relaxed"
        >
          The most powerful platform for students to share, discover, and organize 
          high-quality study materials. Built by students, for students.
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-5">
          <Link to="/notes" className="group px-10 py-5 bg-green-600 text-white shadow-2xl shadow-green-600/30 font-bold rounded-2xl hover:bg-green-700 transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2">
            Explore Notes
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/upload" className="px-10 py-5 glass-dark border-white/40 text-foreground font-bold rounded-2xl hover:bg-white/60 transition-all hover:scale-[1.02] active:scale-95">
            Share Your Notes
          </Link>
        </motion.div>
      </motion.section>

      {/* Features Grid */}
      <div className="mt-40 w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black mb-4">Why Notes Hub?</h2>
          <p className="text-muted-foreground text-lg">Everything you need to excel in your studies.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl mx-auto px-4">
          {[
            { 
              icon: BookOpen, 
              title: 'Curated Content', 
              desc: 'High-quality notes categorized by subject, semester, and year for easy discovery.',
              color: 'bg-blue-500'
            },
            { 
              icon: Users, 
              title: 'Community First', 
              desc: 'Learn from your peers and contribute to a growing library of academic knowledge.',
              color: 'bg-green-500'
            },
            { 
              icon: Zap, 
              title: 'Instant Access', 
              desc: 'Zero friction. Upload or download study materials in seconds with our optimized flow.',
              color: 'bg-amber-500'
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass p-10 rounded-[2.5rem] flex flex-col items-start text-left hover:-translate-y-2 transition-all duration-500 group"
            >
              <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg group-hover:rotate-6 transition-transform`}>
                <feature.icon size={28} />
              </div>
              <h3 className="text-2xl font-black mb-4">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Founder Spotlight */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="mt-40 mb-32 w-full max-w-5xl px-4"
      >
        <div className="glass p-10 md:p-16 rounded-[3rem] flex flex-col md:flex-row items-center gap-12 border-white/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
          
          <div className="relative shrink-0">
            <div className="w-32 h-32 md:w-48 md:h-48 bg-gradient-to-br from-green-500 to-emerald-700 rounded-[2rem] flex items-center justify-center text-white text-5xl md:text-7xl font-black shadow-2xl transform -rotate-3 hover:rotate-0 transition-transform duration-500">
              MB
            </div>
            <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="text-green-600" size={24} />
            </div>
          </div>
          
          <div className="text-center md:text-left relative">
            <div className="flex flex-col md:flex-row md:items-baseline gap-2 mb-6">
              <h2 className="text-4xl font-black tracking-tight">Moogi Bharath</h2>
              <span className="text-green-600 font-bold text-xl">— Founder & CEO</span>
            </div>
            <p className="text-muted-foreground text-xl md:text-2xl leading-relaxed italic mb-8">
              "We're on a mission to democratize academic resources. Notes Hub was built to ensure no student is left behind due to a lack of quality study materials."
            </p>
            <div className="flex justify-center md:justify-start gap-4">
              <div className="w-12 h-1 bg-green-600 rounded-full"></div>
              <div className="w-4 h-1 bg-green-200 rounded-full"></div>
              <div className="w-4 h-1 bg-green-200 rounded-full"></div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

