import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useNotes, useSubjects, useDeleteNote } from '../hooks/useNotes';
import { Note } from '@student-notes/shared';
import { 
  FileText, Star, Clock, Trash, Filter, Search as SearchIcon, X, Calendar, Book, LayoutGrid, List, 
  Cloud, Cpu, Terminal, Binary, Microscope, Atom, Shapes, Calculator, Code2, Database, Network, Shield, Settings2, HelpCircle
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { motion, AnimatePresence } from 'framer-motion';

export function Browse() {
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const { data: subjects, isLoading: subjectsLoading } = useSubjects();
  const { data: notes, isLoading: notesLoading } = useNotes({
    subjectId: subjectId || undefined,
    semester: semester ? Number(semester) : undefined,
  });

  const filteredNotes = useMemo(() => {
    if (!notes) return [];
    if (!searchQuery.trim()) return notes;
    
    const query = searchQuery.toLowerCase();
    return notes.filter(note => 
      note.title.toLowerCase().includes(query) || 
      note.description?.toLowerCase().includes(query) ||
      note.tags?.some(tag => tag.toLowerCase().includes(query)) ||
      note.subjectName?.toLowerCase().includes(query)
    );
  }, [notes, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Browse Library</h1>
          <p className="text-muted-foreground mt-1">Explore {notes?.length || 0} community-shared study materials</p>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-100/50 p-1 rounded-xl">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <LayoutGrid size={20} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      {/* Top Search & Filter Bar */}
      <div className="glass p-3 rounded-[2rem] border-white/60 shadow-xl shadow-green-900/5">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="flex-1 relative group">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-green-600 transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search by title, tags, or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-border rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative min-w-[200px]">
              <Book className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600/50" size={18} />
              <select 
                className="w-full bg-white border border-border rounded-2xl py-4 pl-11 pr-10 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all appearance-none font-bold text-sm cursor-pointer"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
              >
                <option value="">All Subjects</option>
                {subjects?.map(sub => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={16} />
            </div>

            <div className="relative min-w-[160px]">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600/50" size={18} />
              <select 
                className="w-full bg-white border border-border rounded-2xl py-4 pl-11 pr-10 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all appearance-none font-bold text-sm cursor-pointer"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(s => (
                  <option key={s} value={s.toString()}>Semester {s}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={16} />
            </div>

            {(subjectId || semester || searchQuery) && (
              <button 
                onClick={() => { setSubjectId(''); setSemester(''); setSearchQuery(''); }}
                className="flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl transition-all"
              >
                <X size={18} />
                <span className="sm:hidden lg:inline">Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="relative min-h-[400px]">
        {notesLoading ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-64 glass rounded-[2rem] animate-pulse" />
            ))}
          </div>
        ) : filteredNotes.length > 0 ? (
          <motion.div 
            layout
            className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}
          >
            <AnimatePresence>
              {filteredNotes.map((note) => (
                <NoteCard key={note.id} note={note} viewMode={viewMode} subjects={subjects || []} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 glass rounded-[3rem] border-dashed text-center">
            <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mb-6">
              <SearchIcon size={40} />
            </div>
            <h3 className="text-xl font-black mb-2">No notes found</h3>
            <p className="text-muted-foreground max-w-xs">
              We couldn't find any notes matching your search. Try adjusting your filters or keywords.
            </p>
            <button 
              onClick={() => { setSubjectId(''); setSemester(''); setSearchQuery(''); }}
              className="mt-8 text-green-600 font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


function getSubjectIcon(subjectName: string = '') {
  const name = subjectName.toLowerCase();
  if (name.includes('aws') || name.includes('cloud')) return <Cloud size={64} />;
  if (name.includes('vlsi') || name.includes('circuit') || name.includes('hardware') || name.includes('design')) return <Cpu size={64} />;
  if (name.includes('cs') || name.includes('computer') || name.includes('programming') || name.includes('code')) return <Terminal size={64} />;
  if (name.includes('math') || name.includes('algebra') || name.includes('calc')) return <Calculator size={64} />;
  if (name.includes('physics') || name.includes('atom') || name.includes('quantum')) return <Atom size={64} />;
  if (name.includes('data') || name.includes('sql') || name.includes('db')) return <Database size={64} />;
  if (name.includes('network') || name.includes('internet')) return <Network size={64} />;
  if (name.includes('security') || name.includes('cyber')) return <Shield size={64} />;
  if (name.includes('science') || name.includes('lab')) return <Microscope size={64} />;
  if (name.includes('binary') || name.includes('logic')) return <Binary size={64} />;
  return <FileText size={64} />;
}

function NoteCard({ note, viewMode, subjects }: { note: Note; viewMode: 'grid' | 'list', subjects?: any[] }) {
  const user = useAuthStore(state => state.user);
  const deleteMutation = useDeleteNote();
  const isOwnNote = user?.uid === note.uploadedBy;
  const subjectCode = subjects?.find(s => s.id === note.subjectId)?.subjectCode || note.subjectName || 'General';

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this note?')) {
      deleteMutation.mutate({ noteId: note.id, s3Key: note.s3Key });
    }
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass p-6 rounded-2xl border-white/60 hover:shadow-xl hover:shadow-green-900/5 transition-all group relative"
      >
        <Link to={`/notes/${note.id}`} className="flex items-center gap-6">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <FileText size={32} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg font-black truncate">{note.title}</h3>
              <div className="flex items-center gap-1 text-amber-500 shrink-0">
                <Star size={14} className="fill-current" />
                <span className="text-sm font-black">{note.averageRating.toFixed(1)}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground font-bold uppercase tracking-wider">
              <span className="text-green-600">{subjectCode}</span>
              <span>Sem {note.semester}</span>
              <span>{new Date(note.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="hidden sm:flex flex-wrap gap-2 justify-end max-w-[200px]">
            {note.tags?.slice(0, 2).map(tag => (
              <span key={tag} className="px-2 py-1 bg-gray-50 text-[10px] rounded-lg">#{tag}</span>
            ))}
          </div>
        </Link>
        {isOwnNote && (
          <button 
            onClick={handleDelete}
            className="absolute right-4 top-4 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash size={16} />
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group relative h-full"
    >
      <Link 
        to={`/notes/${note.id}`}
        className="block h-full glass rounded-[2.5rem] p-6 border-white/60 hover:shadow-2xl hover:shadow-green-900/10 transition-all duration-500 group-hover:-translate-y-2 flex flex-col"
      >
        <div className="relative h-40 bg-gradient-to-br from-green-50 to-emerald-50 rounded-[1.8rem] mb-6 overflow-hidden flex items-center justify-center shrink-0">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-300 via-transparent to-transparent"></div>
          <div className="text-green-200 group-hover:text-green-400 group-hover:scale-110 transition-all duration-500">
            {getSubjectIcon(note.subjectName)}
          </div>
          
          <div className="absolute top-4 right-4 px-3 py-1.5 glass bg-white/90 backdrop-blur-md rounded-xl flex items-center gap-1.5 shadow-sm">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-black">{note.averageRating.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-black bg-green-100 text-green-700 px-2.5 py-1 rounded-lg uppercase tracking-widest">
                SEM {note.semester}
              </span>
              <span className="text-[10px] font-black bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg uppercase tracking-widest truncate">
                {subjectCode}
              </span>
            </div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-green-600 transition-colors line-clamp-2 leading-tight">{note.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{note.description || 'No description provided.'}</p>
          </div>

          <div className="mt-auto pt-6 border-t border-border/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-current" />
                <span className="text-sm font-bold">{note.averageRating.toFixed(1)}</span>
                <span className="text-[11px] text-muted-foreground">({note.ratingCount})</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-[11px] font-medium">{new Date(note.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-1.5">
              {note.tags?.slice(0, 3).map(tag => (
                <span key={tag} className="px-2 py-0.5 bg-gray-50 border border-gray-100 rounded-md text-[10px] font-bold text-gray-500 uppercase tracking-tighter">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Link>
      {isOwnNote && (
        <button 
          onClick={handleDelete}
          className="absolute top-4 left-4 p-3 bg-white/80 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-all shadow-sm backdrop-blur-sm z-10"
        >
          <Trash size={18} />
        </button>
      )}
    </motion.div>
  );
}

function ChevronDown({ className, size }: { className?: string; size?: number }) {
  return (
    <svg 
      className={className} 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6"/>
    </svg>
  );
}
