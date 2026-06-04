import { Bookmark, Sparkles, Search, ArrowRight, Clock, Star, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSavedNotes, useSubjects } from '../hooks/useNotes';
import { Link } from 'react-router-dom';

export function SavedNotes() {
  const { data: savedNotes, isLoading } = useSavedNotes();
  const { data: subjects } = useSubjects();

  return (
    <div className="max-w-7xl mx-auto px-4 pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Saved Materials</h1>
          <p className="text-muted-foreground font-medium">Your personal collection of bookmarked study notes</p>
        </div>
        
        {savedNotes && savedNotes.length > 0 && (
          <div className="bg-emerald-50 px-6 py-3 rounded-2xl border border-emerald-100">
            <p className="text-emerald-700 font-black text-sm uppercase tracking-widest">
              {savedNotes.length} Items Saved
            </p>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 glass rounded-[2.5rem] animate-pulse" />
          ))}
        </div>
      ) : savedNotes && savedNotes.length > 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {savedNotes.map((note) => (
            <motion.div
              key={note.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group"
            >
              <Link 
                to={`/notes/${note.id}`}
                className="block glass rounded-[2.5rem] p-6 border-white/60 hover:shadow-2xl hover:shadow-emerald-900/10 transition-all duration-500 group-hover:-translate-y-2 flex flex-col h-full"
              >
                <div className="relative h-32 bg-gradient-to-br from-emerald-50 to-green-50 rounded-[1.8rem] mb-6 flex items-center justify-center">
                  <FileText size={48} className="text-emerald-200 group-hover:text-emerald-300 transition-colors" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-lg uppercase tracking-widest">
                      {subjects?.find(s => s.id === note.subjectId)?.subjectCode || note.subjectName}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl mb-2 line-clamp-1">{note.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-6">{note.description}</p>
                </div>

                <div className="pt-6 border-t border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold">{note.averageRating.toFixed(1)}</span>
                  </div>
                  <span className="text-emerald-600 font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    View Note <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-24 h-24 bg-gray-50 text-gray-200 rounded-[2rem] flex items-center justify-center mb-8">
            <Bookmark size={48} />
          </div>
          <h2 className="text-2xl font-black mb-3">Your library is empty</h2>
          <p className="text-muted-foreground max-w-sm mb-10 font-medium">
            Find materials you like and click the bookmark icon to save them here for quick access.
          </p>
          <Link 
            to="/notes" 
            className="px-8 py-4 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
          >
            Browse Materials
          </Link>
        </div>
      )}
    </div>
  );
}
