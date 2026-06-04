import { useState } from 'react';
import { useSubjects } from '../hooks/useNotes';
import { db } from '../lib/firebase';
import { doc, deleteDoc, collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { useQueryClient } from '@tanstack/react-query';
import { Trash, Plus } from 'lucide-react';

const generateSubjectCode = (name: string, existingCodes: string[]) => {
  const words = name.trim().split(' ').filter(w => w.length > 0);
  let baseCode = '';
  if (words.length === 1) {
    baseCode = words[0].substring(0, 4).toUpperCase();
  } else {
    baseCode = words.map(w => w[0]).join('').toUpperCase();
  }
  
  if (baseCode.length < 2) baseCode = name.substring(0, 3).toUpperCase();

  let counter = 101;
  let code = `${baseCode}${counter}`;
  while (existingCodes.includes(code)) {
    counter++;
    code = `${baseCode}${counter}`;
  }
  
  return code;
};

export function ManageSubjects() {
  const { data: subjects, isLoading } = useSubjects();
  const queryClient = useQueryClient();
  const [newSubject, setNewSubject] = useState('');

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    try {
      await deleteDoc(doc(db, 'subjects', id));
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    } catch (e: any) {
      alert('Failed to delete subject: ' + e.message);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newSubject.trim();
    if (!trimmedName) return;
    
    if (subjects?.some(s => s.name.toLowerCase() === trimmedName.toLowerCase())) {
      alert('A subject with this name already exists.');
      return;
    }

    try {
      const existingCodes = subjects?.map(s => (s as any).subjectCode).filter(Boolean) || [];
      const newCode = generateSubjectCode(trimmedName, existingCodes);

      await addDoc(collection(db, 'subjects'), {
        name: trimmedName,
        subjectCode: newCode,
        noteCount: 0
      });
      setNewSubject('');
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    } catch (e: any) {
      alert('Failed to add subject: ' + e.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto glass p-8 rounded-3xl">
      <h1 className="text-3xl font-bold mb-8">Manage Subjects</h1>
      
      <form onSubmit={handleAdd} className="flex gap-4 mb-8">
        <input 
          type="text" 
          value={newSubject}
          onChange={e => setNewSubject(e.target.value)}
          placeholder="New Subject Name (e.g., Computer Science)"
          className="flex-1 bg-background border border-border rounded-xl p-3 outline-none focus:border-green-500"
        />
        <button type="submit" className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add
        </button>
      </form>

      <div className="space-y-4">
        {isLoading ? (
          <p>Loading subjects...</p>
        ) : subjects?.length === 0 ? (
          <p className="text-muted-foreground">No subjects found in the database.</p>
        ) : (
          subjects?.map(sub => (
            <div key={sub.id} className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
              <div>
                <p className="font-bold">{sub.name}</p>
                <p className="text-xs text-muted-foreground">Code: {(sub as any).subjectCode || sub.id}</p>
              </div>
              <button 
                onClick={() => handleDelete(sub.id)}
                className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                title="Delete Subject"
              >
                <Trash className="w-5 h-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
