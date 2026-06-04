import { useParams, useSearchParams } from 'react-router-dom';
import { useNote, useRateNote, useUserProfile, useSaveNote, useUnsaveNote, useIsNoteSaved, useSubjects } from '../hooks/useNotes';
import { Star, Download, Calendar, Book, Layers, User as UserIcon, Share2, AlertTriangle, ChevronLeft, ShieldCheck, Award, MessageSquare, ExternalLink, FileText, Bookmark, BookmarkCheck, Maximize } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { getDownloadUrlFromStorage } from '../lib/storage';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

export function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const subjectId = searchParams.get('subjectId');
  const user = useAuthStore(state => state.user);

  const { data: note, isLoading } = useNote(id!);
  const { data: contributor, isLoading: contributorLoading } = useUserProfile(note?.uploadedBy);
  const { data: isSaved } = useIsNoteSaved(id);
  const { data: subjects } = useSubjects();
  const saveMutation = useSaveNote();
  const unsaveMutation = useUnsaveNote();
  
  const rateMutation = useRateNote();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleFullscreen = () => {
    if (previewRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        previewRef.current.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      }
    }
  };


  useEffect(() => {
    if (note?.s3Key) {
      getDownloadUrlFromStorage(note.s3Key)
        .then(url => setFileUrl(url))
        .catch(err => {
          console.error("Error getting storage URL:", err);
          setError("Failed to load file preview.");
        });
    }
  }, [note?.s3Key]);


  if (isLoading) return (
    <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
      <div className="h-40 glass rounded-[2rem]"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-[600px] glass rounded-[2rem]"></div>
        <div className="space-y-6">
          <div className="h-64 glass rounded-[2rem]"></div>
          <div className="h-64 glass rounded-[2rem]"></div>
        </div>
      </div>
    </div>
  );
  
  if (!note) return (
    <div className="max-w-xl mx-auto text-center py-32 glass rounded-[3rem]">
      <AlertTriangle className="w-16 h-16 mx-auto text-amber-500 mb-6" />
      <h2 className="text-2xl font-black mb-4">Note not found</h2>
      <Link to="/notes" className="text-green-600 font-bold hover:underline">Back to browse</Link>
    </div>
  );

  const isOfficeDoc = fileUrl?.match(/\.(doc|docx|ppt|pptx|xls|xlsx)$/i) || note?.contentType?.includes('officedocument') || note?.contentType?.includes('msword');
  
  let previewUrl = fileUrl ? `${fileUrl}#view=FitH` : '';
  if (isOfficeDoc && fileUrl) {
    previewUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`;
  }

  const handleRate = () => {
    if (rating > 0) {
      rateMutation.mutate({ subjectId: note.subjectId, noteId: note.id, score: rating });
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: note.title,
      text: note.description,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const handleToggleSave = () => {
    if (!user) return alert('Please sign in to save notes');
    if (isSaved) {
      unsaveMutation.mutate(id!);
    } else {
      saveMutation.mutate(id!);
    }
  };

  const isOwnNote = user?.uid === note.uploadedBy;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto pb-20"
    >
      {/* Header / Top Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 px-4">
        <div className="flex-1">
          <Link to="/notes" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-green-600 mb-6 transition-colors group">
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Browse
          </Link>
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black rounded-full uppercase tracking-widest">
              Semester {note.semester}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-[10px] font-black rounded-full uppercase tracking-widest">
              {note.year}
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 leading-tight">{note.title}</h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl">{note.description || 'No description provided.'}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 shrink-0">
          <button 
            onClick={handleToggleSave}
            className={`flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all active:scale-95 border border-white/40 ${
              isSaved 
                ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                : 'glass-dark text-foreground hover:bg-white/60'
            }`}
          >
            {isSaved ? <BookmarkCheck size={20} className="fill-current" /> : <Bookmark size={20} />}
            {isSaved ? 'Saved' : 'Save'}
          </button>
          
          <button 
            onClick={handleShare}
            className="flex items-center justify-center gap-2 px-6 py-4 glass-dark border-white/40 text-foreground font-bold rounded-2xl hover:bg-white/60 transition-all active:scale-95"
          >
            <Share2 size={20} />
            Share
          </button>

          <a 
            href={fileUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-3 px-10 py-4 bg-green-600 text-white shadow-2xl shadow-green-600/30 font-black rounded-2xl hover:bg-green-700 transition-all hover:scale-[1.02] active:scale-95"
          >
            <Download size={22} />
            Download PDF
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 px-4">
        {/* Document Preview */}
        <div className="lg:col-span-2 space-y-8">
          <div ref={previewRef} className="glass rounded-[2.5rem] overflow-hidden relative aspect-[3/4] md:aspect-auto md:h-[800px] border-white/60 shadow-2xl shadow-green-900/5 bg-white">
            {fileUrl && (
              <button
                onClick={handleFullscreen}
                className="absolute top-4 right-4 z-10 p-3 bg-white/80 hover:bg-white text-gray-700 rounded-xl shadow-lg backdrop-blur-sm transition-all active:scale-95 group border border-gray-200/50"
                title="Toggle Fullscreen"
              >
                <Maximize size={20} className="group-hover:scale-110 transition-transform" />
              </button>
            )}
            {fileUrl ? (
              <iframe
                src={previewUrl}
                className="w-full h-full border-none"
                title="Document Preview"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-12">
                <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-6">
                  <FileText size={40} className="animate-pulse" />
                </div>
                <h3 className="text-xl font-bold mb-2">Loading Preview...</h3>
                <p className="text-muted-foreground">If the preview doesn't load, you can download the file directly.</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Contributor Card */}
          <div className="glass p-8 rounded-[2.5rem] border-white/60 shadow-xl shadow-green-900/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full -mr-16 -mt-16 blur-3xl transition-all group-hover:bg-green-500/10"></div>
            
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-6 flex items-center gap-2">
              <UserIcon size={14} className="text-green-600" />
              Verified Contributor
            </h3>

            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center text-green-700 font-black text-2xl shadow-inner border border-green-200/50">
                {contributor?.name?.[0] || 'S'}
              </div>
              <div>
                <h4 className="text-xl font-black leading-tight flex items-center gap-1.5">
                  {contributor?.name || 'Loading...'}
                  <ShieldCheck size={18} className="text-green-600" />
                </h4>
                <p className="text-sm text-muted-foreground font-medium">Active Member</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/50 p-4 rounded-2xl border border-white/40">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Uploads</p>
                <p className="text-lg font-black">{contributor?.stats?.uploads || 12}</p>
              </div>
              <div className="bg-white/50 p-4 rounded-2xl border border-white/40">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Rating</p>
                <div className="flex items-center gap-1">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <p className="text-lg font-black">4.9</p>
                </div>
              </div>
            </div>

            <button className="w-full py-4 bg-gray-50 hover:bg-green-50 text-gray-600 hover:text-green-700 font-bold rounded-2xl transition-all flex items-center justify-center gap-2 border border-border/50">
              <MessageSquare size={18} />
              Contact Contributor
            </button>
          </div>

          {/* Note Metadata */}
          <div className="glass p-8 rounded-[2.5rem] border-white/60 shadow-xl shadow-green-900/5 space-y-8">
            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <Layers size={14} className="text-green-600" />
              Note Information
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                    <Book size={18} />
                  </div>
                  <span className="text-sm font-bold text-muted-foreground">Subject</span>
                </div>
                <span className="text-sm font-black text-green-700 bg-green-50 px-3 py-1 rounded-lg">{subjects?.find(s => s.id === note.subjectId)?.subjectCode || note.subjectName}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                    <Calendar size={18} />
                  </div>
                  <span className="text-sm font-bold text-muted-foreground">Published</span>
                </div>
                <span className="text-sm font-black">{new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                    <Star size={18} />
                  </div>
                  <span className="text-sm font-bold text-muted-foreground">Average Rating</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black">{note.averageRating.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">({note.ratingCount} reviews)</span>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-border/50">
              <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Rate this material</h4>
              {user && !isOwnNote ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="transition-transform active:scale-90"
                      >
                        <Star
                          size={32}
                          className={`transition-colors ${
                            (hoverRating || rating) >= star
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleRate}
                    disabled={rating === 0 || rateMutation.isPending}
                    className="w-full py-4 bg-green-600 text-white font-black rounded-2xl hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-600/20"
                  >
                    {rateMutation.isPending ? 'Submitting...' : 'Submit Rating'}
                  </button>
                  {rateMutation.isSuccess && (
                    <p className="text-xs font-bold text-green-600 animate-bounce">Thank you for rating!</p>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-2xl text-center">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-loose">
                    {isOwnNote ? 'You cannot rate your own notes.' : 'Please sign in to rate this note.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

