import { Link } from 'react-router-dom';
import { useMyNotes, useDeleteNote, useSubjects } from '../hooks/useNotes.js';
import { FileText, Star, Clock, Trash } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export function MyNotes() {
  const { data: notes, isLoading } = useMyNotes();
  const { data: subjects } = useSubjects();
  const deleteNote = useDeleteNote();

  const handleDelete = async (noteId: string, s3Key?: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    try {
      await deleteNote.mutateAsync({ noteId, s3Key });
    } catch (e) {
      alert('Failed to delete note');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Uploads</h1>
        <Link to="/upload" className="px-6 py-2 bg-green-600 hover:bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)] text-white font-semibold rounded-full transition-all">
          Upload New
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-48 glass rounded-3xl"></div>)}
        </div>
      ) : notes?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 glass rounded-[2rem] text-center px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-green-600/10 blur-[100px] rounded-full pointer-events-none"></div>
          <div className="bg-green-500/20 p-6 rounded-full mb-6 ring-1 ring-green-500/30 relative z-10">
            <FileText className="w-12 h-12 text-green-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2 relative z-10">No Notes Uploaded Yet</h2>
          <p className="text-muted-foreground max-w-md mb-8 relative z-10">
            You haven't shared any notes with the community. Upload your first study guide or formula sheet and help your peers!
          </p>
          <Link to="/upload" className="px-8 py-3 bg-green-600 hover:bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)] text-white font-semibold rounded-full transition-all hover:scale-105 active:scale-95 relative z-10">
            Upload Your First Note
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes?.map(note => (
            <div key={note.id} className="relative glass p-6 rounded-3xl flex flex-col group transition-all hover:shadow-[0_8px_32px_0_rgba(34,197,94,0.2)] hover:-translate-y-1">
              <div className="flex-1 mb-4">
                <Link to={`/notes/${note.id}?subjectId=${note.subjectId}`} className="font-bold text-lg group-hover:text-green-400 transition-colors line-clamp-2">{note.title}</Link>
                <p className="text-sm text-muted-foreground mt-1">
                  {((subjects?.find(s => s.id === note.subjectId)) as any)?.subjectCode || note.subjectName || note.subjectId} • Sem {note.semester}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/50 pt-4">
                <div className="flex items-center gap-1 text-green-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-foreground">{note.averageRating.toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <button 
                onClick={() => handleDelete(note.id, note.s3Key)}
                className="absolute top-4 right-4 p-2 text-red-400/50 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
