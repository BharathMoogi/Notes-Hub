import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Note, Subject } from '@student-notes/shared';
import { db } from '../lib/firebase';
import { collection, doc, getDoc, getDocs, query, where, orderBy, limit, runTransaction } from 'firebase/firestore';
import { useAuthStore } from '../store/authStore';

export const useSubjects = () => {
  return useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'subjects'));
      if (snapshot.empty) {
        return [
          { id: 'cs101', subjectCode: 'CS101', name: 'Computer Science', noteCount: 0 },
          { id: 'math101', subjectCode: 'MATH101', name: 'Mathematics', noteCount: 0 },
          { id: 'phy101', subjectCode: 'PHY101', name: 'Physics', noteCount: 0 },
          { id: 'vlsi101', subjectCode: 'VLSI101', name: 'VLSI Design', noteCount: 0 },
        ] as Subject[];
      }
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Subject));
    },
  });
};

export const useNotes = (params: any) => {
  return useQuery({
    queryKey: ['notes', params],
    queryFn: async () => {
      try {
        let q = collection(db, 'notes') as any;
        if (params?.subjectId) q = query(q, where('subjectId', '==', params.subjectId));
        if (params?.semester) q = query(q, where('semester', '==', Number(params.semester)));
        
        const snapshot = await getDocs(q);
        let notes = snapshot.docs.map(d => {
          const data = d.data();
          // Convert Firestore Timestamp to ISO string for consistent handling
          const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt;
          return { ...data, createdAt } as Note;
        });
        
        // Sort in memory to avoid needing Firestore Composite Indexes
        notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return notes.slice(0, 50); // Increased limit to 50
      } catch (err) {
        console.error("Error fetching notes:", err);
        throw err;
      }
    },
  });
};

export const useNote = (noteId: string) => {
  return useQuery({
    queryKey: ['note', noteId],
    queryFn: async () => {
      try {
        const docSnap = await getDoc(doc(db, 'notes', noteId));
        if (!docSnap.exists()) throw new Error('Note not found');
        const data = docSnap.data();
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt;
        return { ...data, createdAt } as Note;
      } catch (err) {
        console.error("Error fetching note:", err);
        throw err;
      }
    },
    enabled: !!noteId,
  });
};

export const useMyNotes = () => {
  const user = useAuthStore(state => state.user);
  return useQuery({
    queryKey: ['my-notes', user?.uid],
    queryFn: async () => {
      if (!user) return [];
      try {
        const q = query(collection(db, 'notes'), where('uploadedBy', '==', user.uid));
        const snapshot = await getDocs(q);
        let notes = snapshot.docs.map(d => {
          const data = d.data();
          const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt;
          return { ...data, createdAt } as Note;
        });
        
        return notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (err) {
        console.error("Error fetching my notes:", err);
        throw err;
      }
    },
    enabled: !!user,
  });
};

export const useCreateNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/notes', data) as any,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['my-notes'] });
    },
  });
};

export const useRateNote = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation({
    mutationFn: async ({ subjectId, noteId, score }: { subjectId: string; noteId: string; score: number }) => {
      if (!user) throw new Error('Must be logged in to rate');
      
      const ratingRef = doc(db, 'ratings', `${noteId}_${user.uid}`);
      const noteRef = doc(db, 'notes', noteId);

      await runTransaction(db, async (t) => {
        const ratingDoc = await t.get(ratingRef);
        if (ratingDoc.exists()) throw new Error('Already rated');

        const noteDoc = await t.get(noteRef);
        if (!noteDoc.exists()) throw new Error('Note not found');

        const noteData = noteDoc.data() as Note;
        const newCount = (noteData.ratingCount || 0) + 1;
        const newAverage = ((noteData.averageRating || 0) * (noteData.ratingCount || 0) + score) / newCount;

        t.set(ratingRef, { noteId, userId: user.uid, score, createdAt: new Date().toISOString() });
        t.update(noteRef, { 
          ratingCount: newCount, 
          averageRating: newAverage 
        });
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['note', variables.noteId] });
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
};

import { deleteDoc } from 'firebase/firestore';
import { deleteFileFromStorage } from '../lib/storage';

export const useDeleteNote = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ noteId, s3Key }: { noteId: string, s3Key?: string }) => {
      // Delete file from Firebase Storage
      if (s3Key) {
        try {
          await deleteFileFromStorage(s3Key);
        } catch (err) {
          console.error("Storage deletion error:", err);
        }
      }

      // Delete metadata from Firestore
      await deleteDoc(doc(db, 'notes', noteId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['my-notes'] });
    }
  });
};
export const useUserProfile = (uid?: string) => {
  return useQuery({
    queryKey: ['user-profile', uid],
    queryFn: async () => {
      if (!uid) return null;
      try {
        const docSnap = await getDoc(doc(db, 'users', uid));
        if (!docSnap.exists()) return { name: 'Anonymous Student', email: '' };
        return docSnap.data() as { name: string; email: string; photoURL?: string; bio?: string; stats?: { uploads: number; totalRatings: number } };
      } catch (err) {
        console.error("Error fetching user profile:", err);
        return { name: 'Student', email: '' };
      }
    },
    enabled: !!uid,
  });
};

export const useSaveNote = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation({
    mutationFn: async (noteId: string) => {
      if (!user) throw new Error('Must be logged in to save notes');
      const saveRef = doc(db, 'saved_notes', `${user.uid}_${noteId}`);
      await tSet(saveRef, { userId: user.uid, noteId, savedAt: new Date().toISOString() });
    },
    onSuccess: (_, noteId) => {
      queryClient.invalidateQueries({ queryKey: ['is-saved', noteId] });
      queryClient.invalidateQueries({ queryKey: ['saved-notes'] });
    },
  });
};

export const useUnsaveNote = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation({
    mutationFn: async (noteId: string) => {
      if (!user) throw new Error('Must be logged in');
      const saveRef = doc(db, 'saved_notes', `${user.uid}_${noteId}`);
      await deleteDoc(saveRef);
    },
    onSuccess: (_, noteId) => {
      queryClient.invalidateQueries({ queryKey: ['is-saved', noteId] });
      queryClient.invalidateQueries({ queryKey: ['saved-notes'] });
    },
  });
};

export const useIsNoteSaved = (noteId?: string) => {
  const user = useAuthStore(state => state.user);
  return useQuery({
    queryKey: ['is-saved', noteId, user?.uid],
    queryFn: async () => {
      if (!user || !noteId) return false;
      const saveRef = doc(db, 'saved_notes', `${user.uid}_${noteId}`);
      const docSnap = await getDoc(saveRef);
      return docSnap.exists();
    },
    enabled: !!user && !!noteId,
  });
};

export const useSavedNotes = () => {
  const user = useAuthStore(state => state.user);
  return useQuery({
    queryKey: ['saved-notes', user?.uid],
    queryFn: async () => {
      if (!user) return [];
      const q = query(collection(db, 'saved_notes'), where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const savedNoteIds = snapshot.docs.map(d => d.data().noteId);
      
      if (savedNoteIds.length === 0) return [];
      
      // Fetch actual note data for these IDs
      const notesSnapshot = await getDocs(query(collection(db, 'notes'), where('id', 'in', savedNoteIds.slice(0, 10))));
      return notesSnapshot.docs.map(d => {
        const data = d.data();
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt;
        return { ...data, createdAt } as Note;
      });
    },
    enabled: !!user,
  });
};

// Helper for setDoc
import { setDoc as tSet } from 'firebase/firestore';
