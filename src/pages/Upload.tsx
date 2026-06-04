import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubjects } from '../hooks/useNotes';
import { UploadCloud, FileText, X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { uploadFileToStorage } from '../lib/storage';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, runTransaction, serverTimestamp, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';

export function Upload() {
  const navigate = useNavigate();
  const { data: subjects, isLoading: subjectsLoading } = useSubjects();
  const user = useAuthStore(state => state.user);
  
  const fallbackSubjects = [
    { id: 'cs101', name: 'Computer Science' },
    { id: 'math101', name: 'Mathematics' },
    { id: 'phy101', name: 'Physics' }
  ];
  
  const displaySubjects = subjects?.length ? subjects : fallbackSubjects;
  
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Submit button clicked!");
    
    try {
      if (files.length === 0) {
        setError("Please select at least one file to upload.");
        return;
      }
      if (!user) {
        setError("You must be logged in to upload notes.");
        return;
      }

      const form = e.currentTarget;
      const titleInput = form.elements.namedItem('title') as HTMLInputElement;
      const descriptionInput = form.elements.namedItem('description') as HTMLTextAreaElement;
      const subjectSelect = form.elements.namedItem('subjectId') as HTMLSelectElement;
      const semesterSelect = form.elements.namedItem('semester') as HTMLSelectElement;
      const yearInput = form.elements.namedItem('year') as HTMLInputElement;
      const tagsInput = form.elements.namedItem('tags') as HTMLInputElement;

      if (!subjectSelect.value) {
        setError('Please select a subject.');
        return;
      }

      const noteData = {
        title: titleInput.value,
        description: descriptionInput.value,
        subjectId: subjectSelect.value,
        subjectName: subjectSelect.selectedOptions[0]?.text || 'Unknown Subject',
        semester: parseInt(semesterSelect.value),
        year: parseInt(yearInput.value),
        tags: tagsInput.value.split(',').map(t => t.trim()).filter(Boolean),
      };

      if (!noteData.title) {
        setError("Please provide a title for your note.");
        return;
      }

      console.log("Data validation passed. Starting upload sequence...");
      setIsUploading(true);
      setError(null);
      
      let lastNoteId = '';

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setCurrentFileIndex(i + 1);
        setUploadProgress(0);
        
        console.log(`Step 1: Firebase Storage upload for file ${i + 1}...`);
        const storagePath = await uploadFileToStorage(file, user.uid, (progress) => {
          setUploadProgress(progress);
        });
        
        console.log(`Step 2: Firestore update for file ${i + 1}...`);
        const newNoteRef = doc(collection(db, 'notes'));
        const subjectRef = doc(db, 'subjects', noteData.subjectId);
        
        await runTransaction(db, async (transaction) => {
          if (!noteData.subjectId.includes('101')) {
            const subjectDoc = await transaction.get(subjectRef);
            if (subjectDoc.exists()) {
              transaction.update(subjectRef, {
                noteCount: (subjectDoc.data().noteCount || 0) + 1
              });
            }
          }

          transaction.set(newNoteRef, {
            ...noteData,
            title: files.length > 1 ? `${noteData.title} - Part ${i + 1}` : noteData.title,
            fileName: file.name,
            contentType: file.type,
            size: file.size,
            id: newNoteRef.id,
            s3Key: storagePath,
            uploadedBy: user.uid,
            createdAt: serverTimestamp(),
            averageRating: 0,
            ratingCount: 0,
            totalRatingSum: 0
          });
        });
        
        lastNoteId = newNoteRef.id;

        // Trigger RAG processing and wait for it
        try {
          setUploadProgress(95); // visually indicate we are processing AI
          const { processNoteForRAG } = await import('../lib/ragService');
          await processNoteForRAG(file, newNoteRef.id, files.length > 1 ? `${noteData.title} - Part ${i + 1}` : noteData.title);
          setUploadProgress(100);
        } catch (ragErr: any) {
          console.error(`Failed to load or process RAG service for file ${i + 1}:`, ragErr);
          // Don't throw here, just continue to next file
        }
      }
      
      // Navigate to the last uploaded note, or maybe just go back to my-notes
      setTimeout(() => {
        if (files.length > 1) {
          navigate('/notes');
        } else {
          navigate(`/notes/${lastNoteId}`);
        }
      }, 800);

    } catch (err: any) {
      console.error("FATAL SUBMIT ERROR:", err);
      setError(err.message || 'An error occurred while preparing the upload.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10 text-center lg:text-left">
        <h1 className="text-4xl font-black mb-3">Share Your Knowledge</h1>
        <p className="text-muted-foreground text-lg">Help your fellow students by uploading high-quality study materials.</p>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600"
        >
          <AlertCircle size={20} />
          <p className="text-sm font-bold">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto p-1 hover:bg-red-100 rounded-full transition-colors">
            <X size={16} />
          </button>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: File Upload */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 space-y-6">
            <div className="glass p-2 rounded-[2rem] overflow-hidden">
              <label className={`
                relative flex flex-col items-center justify-center h-80 rounded-[1.8rem] border-2 border-dashed transition-all cursor-pointer
                ${file ? 'border-green-500 bg-green-50/30' : 'border-gray-200 hover:border-green-400 hover:bg-green-50/10'}
              `}>
                <input 
                  type="file" 
                  multiple
                  onChange={(e) => {
                    const selectedFiles = Array.from(e.target.files || []);
                    if (selectedFiles.length > 0) {
                      setFiles(prev => [...prev, ...selectedFiles]);
                      setError(null);
                    }
                  }} 
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />

                
                <AnimatePresence mode="wait">
                  {files.length > 0 ? (
                    <motion.div 
                      key="file-selected"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center text-center p-6 w-full"
                    >
                      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                        <CheckCircle2 size={32} />
                      </div>
                      <p className="font-bold text-sm mb-1">{files.length} file{files.length > 1 ? 's' : ''} selected</p>
                      
                      <div className="flex flex-col gap-1 w-full max-w-[220px] max-h-24 overflow-y-auto mb-2 text-left">
                        {files.map((f, i) => (
                          <div key={i} className="text-xs truncate flex justify-between items-center bg-white/50 px-2 py-1 rounded">
                            <span className="truncate">{f.name}</span>
                            <button 
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setFiles(files.filter((_, index) => index !== i));
                              }}
                              className="text-red-500 hover:text-red-700 ml-2"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-2">
                        {(files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2)} MB TOTAL
                      </p>
                      <button 
                        type="button"
                        onClick={(e) => { e.preventDefault(); setFiles([]); }}
                        className="mt-4 text-xs font-bold text-red-500 hover:underline"
                      >
                        Remove all
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="no-file"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center text-center p-6"
                    >
                      <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                        <UploadCloud size={32} />
                      </div>
                      <p className="font-bold text-sm mb-2">Drop your file here</p>
                      <p className="text-xs text-muted-foreground">PDF, DOCX, or Images up to 50MB</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </label>
            </div>

            <div className="glass p-6 rounded-3xl space-y-4">
              <div className="flex gap-3">
                <div className="shrink-0 w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
                  <Info size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold mb-1">Quick Tip</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Good titles and clear descriptions help your notes get discovered faster by other students.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass p-8 rounded-[2.5rem] space-y-8">
            <div className="space-y-6">
              <h3 className="text-xl font-black flex items-center gap-2">
                <FileText className="text-green-600" size={20} />
                Note Details
              </h3>
              
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Note Title</label>
                  <input 
                    required 
                    name="title" 
                    placeholder="e.g., Calculus III - Midterm Review"
                    className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Description</label>
                  <textarea 
                    name="description" 
                    rows={4} 
                    placeholder="Provide a brief overview of what's covered in these notes..."
                    className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium resize-none" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Subject</label>
                  <select 
                    required 
                    name="subjectId" 
                    className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium appearance-none cursor-pointer"
                  >
                    <option value="">Select a subject...</option>
                    {!subjectsLoading && displaySubjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Semester</label>
                  <select 
                    required 
                    name="semester" 
                    className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium appearance-none cursor-pointer"
                  >
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s.toString()}>Semester {s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Academic Year</label>
                  <input 
                    required 
                    type="number" 
                    name="year" 
                    defaultValue={new Date().getFullYear()} 
                    className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Tags</label>
                  <input 
                    name="tags" 
                    placeholder="midterm, formulas, notes" 
                    className="w-full bg-white border border-border rounded-2xl p-4 outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium" 
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              {uploadProgress > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-widest text-green-600">
                      File {currentFileIndex} of {files.length} • {uploadProgress < 95 ? 'Uploading...' : 'Finalizing...'}
                    </span>
                    <span className="text-xs font-black">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      className="bg-green-600 h-full rounded-full"
                    />
                  </div>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isUploading || files.length === 0}
                className="w-full py-5 bg-green-600 text-white font-black rounded-2xl hover:bg-green-700 transition-all shadow-xl shadow-green-600/20 disabled:opacity-50 disabled:shadow-none hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3"
              >
                {isUploading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud size={22} />
                    <span>Publish Note</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}


