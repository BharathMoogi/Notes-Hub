import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import fs from 'fs';

// Parse .env file
const envFile = fs.readFileSync('.env', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    env[key.trim()] = valueParts.join('=').trim().replace(/['"]/g, '');
  }
});

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const generateSubjectCode = (name, existingCodes) => {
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

async function migrateSubjects() {
  console.log('Fetching subjects...');
  const snapshot = await getDocs(collection(db, 'subjects'));
  
  const existingCodes = [];
  const subjectsToUpdate = [];
  
  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    if (data.subjectCode) {
      existingCodes.push(data.subjectCode);
    } else {
      subjectsToUpdate.push({ id: docSnap.id, ...data });
    }
  });

  console.log(`Found ${subjectsToUpdate.length} subjects to update.`);

  for (const subject of subjectsToUpdate) {
    const newCode = generateSubjectCode(subject.name, existingCodes);
    existingCodes.push(newCode); // Prevent duplicates during migration
    
    console.log(`Updating ${subject.name} (ID: ${subject.id}) with code: ${newCode}`);
    
    await updateDoc(doc(db, 'subjects', subject.id), {
      subjectCode: newCode
    });
  }

  console.log('Migration complete.');
  process.exit(0);
}

migrateSubjects().catch(console.error);
