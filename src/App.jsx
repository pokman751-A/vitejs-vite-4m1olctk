import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
  deleteDoc,
} from 'firebase/firestore';

// --- FIREBASE INITIALIZATION ---
let app, auth, db;
let isFirebaseSetup = false;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'sistem-pbd-sekolah';

try {
  let config;

  // Jika kod ini berada di dalam ruang Canvas AI
  if (typeof __firebase_config !== 'undefined') {
    config = JSON.parse(__firebase_config);
  }
  // Jika kod ini di bawa keluar ke StackBlitz / Netlify / Vercel
  else {
    // 👇👇👇// Import the functions you need from the SDKs you need
    import { initializeApp } from 'firebase/app';
    import { getAnalytics } from 'firebase/analytics';
    // TODO: Add SDKs for Firebase products that you want to use
    // https://firebase.google.com/docs/web/setup#available-libraries

    // Your web app's Firebase configuration
    // For Firebase JS SDK v7.20.0 and later, measurementId is optional
    const firebaseConfig = {
      apiKey: 'AIzaSyBtXtI3SjWorLgrgZ0T3xw6RADdmw-rPcE',
      authDomain: 'sistem-pbd-sekolah-c8dcb.firebaseapp.com',
      projectId: 'sistem-pbd-sekolah-c8dcb',
      storageBucket: 'sistem-pbd-sekolah-c8dcb.firebasestorage.app',
      messagingSenderId: '231195291663',
      appId: '1:231195291663:web:6621e765dcdaa462d6337a',
      measurementId: 'G-K72YX6MX1L',
    };

    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const analytics = getAnalytics(app);

    // (Biar kosong dahulu sekarang, ikut arahan di skrin StackBlitz nanti)
    config = {
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: '',
    };
    // 👆👆👆 -------------------------------------------------------- 👆👆👆
  }

  // Sahkan jika config telah diisi
  if (config && config.apiKey && config.apiKey !== '') {
    app = initializeApp(config);
    auth = getAuth(app);
    db = getFirestore(app);
    isFirebaseSetup = true;
  }
} catch (error) {
  console.error('Ralat Sambungan Firebase:', error);
}

// Subjek kekal standard (dijadikan nilai lalai)
const DEFAULT_SUBJECTS = [
  'BM',
  'BI',
  'M3',
  'SN',
  'PAI',
  'BA',
  'PJK',
  'PSV',
  'MUZIK',
  'MORAL',
];

// --- KOMPONEN IKON ---
const EditIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>
);
const ChartIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="20" x2="18" y2="10"></line>
    <line x1="12" y1="20" x2="12" y2="4"></line>
    <line x1="6" y1="20" x2="6" y2="14"></line>
  </svg>
);
const SettingsIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);
const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);
const PrinterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 6 2 18 2 18 9"></polyline>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
    <rect x="6" y="14" width="12" height="8"></rect>
  </svg>
);
const DownloadIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="7 10 12 15 17 10"></polyline>
    <line x1="12" y1="15" x2="12" y2="3"></line>
  </svg>
);
const AlertCircle = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="12"></line>
    <line x1="12" y1="16" x2="12.01" y2="16"></line>
  </svg>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEmbedded, setIsEmbedded] = useState(false);

  // --- STATE PENGURUSAN DATA ---
  const [activeTab, setActiveTab] = useState('entry');
  const [classes, setClasses] = useState([]);
  const [studentsData, setStudentsData] = useState([]);
  const [tpData, setTpData] = useState({});
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);

  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(DEFAULT_SUBJECTS[0]);

  const [newClassName, setNewClassName] = useState('');
  const [bulkStudentInput, setBulkStudentInput] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');

  const printAreaRef = useRef();

  // 1. Initialise Authentication & Semak Mod Embed
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('embed') === 'true') {
      setIsEmbedded(true);
    }

    if (!isFirebaseSetup) {
      setLoading(false);
      return; // Berhenti jika Firebase tidak dikonfigurasi
    }

    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error('Auth error:', error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Fetch Data from Firestore
  useEffect(() => {
    if (!isFirebaseSetup || !user) return;

    // Ambil senarai murid dan kelas
    const studentRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'students'
    );
    const unsubscribeStudents = onSnapshot(
      studentRef,
      (snap) => {
        const stList = [];
        const classSet = new Set();

        snap.forEach((doc) => {
          const data = doc.data();
          stList.push({ id: doc.id, ...data });
          if (data.class) classSet.add(data.class);
        });

        const classArray = Array.from(classSet).sort();
        setStudentsData(stList.sort((a, b) => a.name.localeCompare(b.name)));
        setClasses(classArray);

        if (classArray.length > 0 && !selectedClass)
          setSelectedClass(classArray[0]);
      },
      (err) => console.error('Error fetching students:', err)
    );

    // Ambil senarai TP
    const tpRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'tp_records'
    );
    const unsubscribeTp = onSnapshot(
      tpRef,
      (snap) => {
        const tpObj = {};
        snap.forEach((doc) => {
          tpObj[doc.id] = doc.data().value;
        });
        setTpData(tpObj);
      },
      (err) => console.error('Error fetching TP data:', err)
    );

    // Ambil senarai Subjek
    const subjectsRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'settings',
      'subjects_list'
    );
    const unsubscribeSubjects = onSnapshot(
      subjectsRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data().list) {
          setSubjects(docSnap.data().list);
        }
      },
      (err) => console.error('Error fetching subjects:', err)
    );

    return () => {
      if (unsubscribeStudents) unsubscribeStudents();
      if (unsubscribeTp) unsubscribeTp();
      if (unsubscribeSubjects) unsubscribeSubjects();
    };
  }, [user, appId, selectedClass]);

  // --- HANDLERS FIREBASE ---
  const handleTpChange = async (studentId, value) => {
    if (!user) return;
    const key = `${selectedClass}_${selectedSubject}_${studentId}`;
    const docRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'tp_records',
      key
    );
    if (value) {
      await setDoc(docRef, {
        value,
        class: selectedClass,
        subject: selectedSubject,
        studentId,
        updatedAt: new Date().toISOString(),
      });
    } else {
      await deleteDoc(docRef);
    }
  };

  const handleAddClassAndStudents = async () => {
    if (!user || !newClassName.trim() || !bulkStudentInput.trim()) return;
    const className = newClassName.trim().toUpperCase();
    const studentNames = bulkStudentInput
      .split('\n')
      .filter((name) => name.trim() !== '');

    for (const name of studentNames) {
      const newStudentRef = doc(
        collection(db, 'artifacts', appId, 'public', 'data', 'students')
      );
      await setDoc(newStudentRef, {
        class: className,
        name: name.trim().toUpperCase(),
        createdAt: new Date().toISOString(),
      });
    }
    setNewClassName('');
    setBulkStudentInput('');
    setSelectedClass(className);
    alert(
      `${studentNames.length} murid berjaya dimasukkan ke kelas ${className}!`
    );
  };

  const handleDeleteStudent = async (studentId) => {
    if (!user) return;
    const docRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'students',
      studentId
    );
    await deleteDoc(docRef);
  };

  const handleAddSubject = async () => {
    if (!user || !newSubjectName.trim()) return;
    const newSub = newSubjectName.trim().toUpperCase();
    if (subjects.includes(newSub)) {
      alert('Subjek ini sudah wujud.');
      return;
    }

    const updatedSubjects = [...subjects, newSub];
    const docRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'settings',
      'subjects_list'
    );
    await setDoc(docRef, {
      list: updatedSubjects,
      updatedAt: new Date().toISOString(),
    });
    setNewSubjectName('');
    setSelectedSubject(newSub);
    alert(`Subjek ${newSub} berjaya ditambah!`);
  };

  const handleDeleteSubject = async (subjectToRemove) => {
    if (!user) return;
    const updatedSubjects = subjects.filter((s) => s !== subjectToRemove);
    const docRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'settings',
      'subjects_list'
    );
    await setDoc(docRef, {
      list: updatedSubjects,
      updatedAt: new Date().toISOString(),
    });
    if (selectedSubject === subjectToRemove)
      setSelectedSubject(updatedSubjects[0] || '');
  };

  // --- FUNGSI CETAKAN & EKSPORT ---
  const handlePrint = () => {
    const printContent = printAreaRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    const printStyles = `
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #000; }
        .print-header { text-align: center; margin-bottom: 30px; }
        .print-title { font-size: 24px; font-weight: bold; margin-bottom: 5px; text-transform: uppercase; }
        .print-subtitle { font-size: 16px; margin-bottom: 20px; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; margin-bottom: 20px; border: 1px solid #ddd; padding: 10px; border-radius: 5px; }
        .info-item { margin-bottom: 5px; font-size: 14px; }
        .info-label { font-weight: bold; width: 120px; display: inline-block; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 12px;}
        th, td { border: 1px solid #000; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; text-align: center;}
        td.center { text-align: center; }
        .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
        .summary-box { border: 1px solid #000; padding: 10px; text-align: center; }
        .summary-title { font-size: 12px; font-weight: bold; margin-bottom: 5px; }
        .summary-val { font-size: 20px; font-weight: bold; }
        @media print { .no-print { display: none !important; } .page-break { page-break-before: always; } }
      </style>
    `;
    document.body.innerHTML = `<html><head><title>Laporan Analisis PBD</title>${printStyles}</head><body>${printContent}</body></html>`;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const handlePrintSubject = () => {
    let grandTotal = 0,
      grandAssessed = 0,
      grandMTM = 0,
      grandXMTM = 0;
    let grandTP = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

    const classRows = classes
      .map((cls) => {
        const studentsInClass = studentsData.filter((s) => s.class === cls);
        let total = studentsInClass.length,
          assessed = 0,
          mtm = 0,
          xmtm = 0;
        let tpCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

        studentsInClass.forEach((st) => {
          const val = tpData[`${cls}_${selectedSubject}_${st.id}`];
          if (val && val !== 'TH') {
            assessed++;
            tpCounts[val]++;
            if (parseInt(val) >= 3) mtm++;
            else xmtm++;
          }
        });

        grandTotal += total;
        grandAssessed += assessed;
        grandMTM += mtm;
        grandXMTM += xmtm;
        [1, 2, 3, 4, 5, 6].forEach((tp) => (grandTP[tp] += tpCounts[tp]));

        return `<tr><td class="center font-bold">${cls}</td><td class="center">${total}</td><td class="center">${tpCounts[1]}</td><td class="center">${tpCounts[2]}</td><td class="center">${tpCounts[3]}</td><td class="center">${tpCounts[4]}</td><td class="center">${tpCounts[5]}</td><td class="center">${tpCounts[6]}</td><td class="center font-bold" style="color: green;">${mtm}</td><td class="center font-bold" style="color: red;">${xmtm}</td></tr>`;
      })
      .join('');

    const htmlContent = `
        <html><head><title>Laporan Analisis Keseluruhan</title>
        <style>body { font-family: Arial, sans-serif; padding: 20px; } table { width: 100%; border-collapse: collapse; margin-bottom: 40px; font-size: 13px;} th, td { border: 1px solid #000; padding: 10px; text-align: left; } th { background-color: #f2f2f2; font-weight: bold; text-align: center;} td.center { text-align: center; } .total-row { background-color: #e2e8f0; font-weight: bold; }</style>
        </head><body><h2 style="text-align:center">LAPORAN ANALISIS KESELURUHAN MATAPELAJARAN (PBD)</h2><p>Mata Pelajaran: <b>${selectedSubject}</b></p>
        <table><thead><tr><th rowspan="2">Kelas</th><th rowspan="2">Bil. Murid</th><th colspan="6">Tahap Penguasaan (TP)</th><th rowspan="2">MTM<br/>(TP3-TP6)</th><th rowspan="2">BELUM MTM<br/>(TP1-TP2)</th></tr><tr><th>TP 1</th><th>TP 2</th><th>TP 3</th><th>TP 4</th><th>TP 5</th><th>TP 6</th></tr></thead>
        <tbody>${classRows}<tr class="total-row"><td class="center">JUMLAH KESELURUHAN</td><td class="center">${grandTotal}</td><td class="center">${grandTP[1]}</td><td class="center">${grandTP[2]}</td><td class="center">${grandTP[3]}</td><td class="center">${grandTP[4]}</td><td class="center">${grandTP[5]}</td><td class="center">${grandTP[6]}</td><td class="center">${grandMTM}</td><td class="center">${grandXMTM}</td></tr></tbody></table></body></html>
    `;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = htmlContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const handleExportCSV = () => {
    const studentsInClass = studentsData.filter(
      (s) => s.class === selectedClass
    );
    let csvContent =
      'data:text/csv;charset=utf-8,Bil,Nama Murid,Kelas,Matapelajaran,Tahap Penguasaan\n';
    studentsInClass.forEach((student, index) => {
      const key = `${selectedClass}_${selectedSubject}_${student.id}`;
      let tpVal = tpData[key] || 'Belum Ditaksir';
      if (tpVal !== 'TH' && tpVal !== 'Belum Ditaksir') tpVal = `TP ${tpVal}`;
      csvContent += `${index + 1},"${
        student.name
      }",${selectedClass},${selectedSubject},${tpVal}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Analisis_PBD_${selectedClass}_${selectedSubject}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- LOGIK ANALISIS ---
  const currentStudents = useMemo(() => {
    return studentsData.filter((s) => s.class === selectedClass);
  }, [studentsData, selectedClass]);

  const analysisStats = useMemo(() => {
    const stats = {
      total: currentStudents.length,
      assessed: 0,
      tpCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      mtm: 0,
      xmtm: 0,
    };
    currentStudents.forEach((student) => {
      const tpValue =
        tpData[`${selectedClass}_${selectedSubject}_${student.id}`];
      if (tpValue && tpValue !== 'TH') {
        stats.assessed += 1;
        stats.tpCounts[tpValue] += 1;
        if (parseInt(tpValue) >= 3) stats.mtm += 1;
        else stats.xmtm += 1;
      }
    });
    return stats;
  }, [selectedClass, selectedSubject, tpData, currentStudents]);

  // =========================================================================
  // PAPARAN PANDUAN FIREBASE (JIKA SKRIN KOSONG DI STACKBLITZ)
  // =========================================================================
  if (!isFirebaseSetup) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6 font-sans">
        <div className="bg-white p-8 rounded-xl shadow-xl max-w-3xl w-full border-t-4 border-blue-600">
          <div className="flex items-center gap-3 text-red-500 mb-4">
            <AlertCircle />
            <h1 className="text-2xl font-bold">
              Langkah Terakhir: Sambungkan Pangkalan Data
            </h1>
          </div>

          <p className="text-slate-600 mb-6 text-lg">
            Tahniah cikgu! Sistem PBD cikgu hampir siap. Skrin ini muncul kerana
            sistem memerlukan pangkalan data untuk mula menyimpan markah
            murid-murid.
          </p>

          <div className="bg-blue-50 p-6 rounded-lg border border-blue-100 space-y-4">
            <h2 className="font-bold text-blue-900 text-lg border-b border-blue-200 pb-2">
              Cara Mendapatkan Kunci Firebase (Percuma):
            </h2>

            <ol className="list-decimal list-inside text-slate-700 space-y-3 leading-relaxed">
              <li>
                Pergi ke laman web{' '}
                <a
                  href="https://console.firebase.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 font-bold hover:underline"
                >
                  Firebase Console
                </a>{' '}
                dan log masuk guna akaun Google/Delima.
              </li>
              <li>
                Klik butang <strong>"Create a project"</strong> (Namakan: Sistem
                PBD Sekolah).
              </li>
              <li>
                Di halaman utama projek, klik ikon{' '}
                <strong>Web ( &lt;/&gt; )</strong> untuk mendaftar aplikasi web
                cikgu.
              </li>
              <li>
                Salin kod di dalam bahagian <code>firebaseConfig</code>.
              </li>
              <li>
                Cari kod tersebut di dalam fail <strong>App.jsx</strong> cikgu
                (bermula di Baris ke-20) dan <strong>gantikan</strong> bahagian
                yang kosong dengan maklumat yang cikgu salin tadi.
              </li>
              <li>
                Di menu kiri Firebase, pergi ke{' '}
                <strong>Build &gt; Firestore Database</strong> dan klik{' '}
                <em>Create Database</em> (Pilih tetapan{' '}
                <em>Start in Test Mode</em>).
              </li>
              <li>
                Akhir sekali, pergi ke{' '}
                <strong>Build &gt; Authentication</strong>, klik{' '}
                <em>Get Started</em>, pilih tab <em>Sign-in method</em>, dan
                aktifkan pilihan <strong>Anonymous</strong>.
              </li>
            </ol>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6">
            Selepas cikgu memasukkan kunci Firebase di baris ke-20 dalam fail
            App.jsx, skrin ini akan hilang dan Sistem Analisis PBD cikgu akan
            muncul secara rasmi!
          </p>
        </div>
      </div>
    );
  }
  // =========================================================================

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        Sistem sedang memuat turun data...
      </div>
    );

  // --- PAPARAN ANTARA MUKA (UI) UTAMA ---
  return (
    <div
      className={`min-h-screen bg-slate-50 font-sans text-slate-800 ${
        isEmbedded ? 'p-0' : 'pb-10'
      }`}
    >
      {!isEmbedded && (
        <header className="bg-blue-800 text-white p-4 shadow-md sticky top-0 z-10 no-print">
          <div className="container mx-auto flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-bold">
                Sistem Analisis PBD Automatik (Cloud)
              </h1>
              <p className="text-blue-200 text-xs md:text-sm mt-1">
                Data tersimpan di awan secara masa nyata
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm bg-blue-700 py-1 px-3 rounded-full">
              <div className="w-2 h-2 rounded-full bg-green-400"></div> Online
            </div>
          </div>
        </header>
      )}

      <div
        className={`container mx-auto flex flex-col md:flex-row gap-6 ${
          isEmbedded ? 'p-1 mt-1' : 'p-4 mt-4'
        }`}
      >
        <aside className="w-full md:w-64 flex flex-col gap-2 shrink-0 no-print">
          <button
            onClick={() => setActiveTab('entry')}
            className={`flex items-center gap-3 p-3 rounded-lg font-medium transition-colors ${
              activeTab === 'entry'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <EditIcon /> Kemasukan Data
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`flex items-center gap-3 p-3 rounded-lg font-medium transition-colors ${
              activeTab === 'analysis'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <ChartIcon /> Analisis & Cetak
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 p-3 rounded-lg font-medium transition-colors ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <SettingsIcon /> Tetapan Sistem
          </button>

          {activeTab !== 'settings' && (
            <div className="bg-white p-4 mt-4 rounded-lg border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wider">
                Tetapan Semasa
              </h3>

              <label className="block text-sm font-medium text-slate-600 mb-1">
                Kelas
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full border border-slate-300 rounded p-2 mb-4 focus:ring-blue-500 focus:border-blue-500 bg-slate-50"
              >
                {classes.length === 0 ? (
                  <option value="">Tiada Kelas</option>
                ) : null}
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <label className="block text-sm font-medium text-slate-600 mb-1">
                Matapelajaran
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full border border-slate-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50"
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}
        </aside>

        <main className="flex-1 bg-white rounded-lg border border-slate-200 shadow-sm min-h-[600px] overflow-hidden relative">
          {/* TAB TETAPAN */}
          {activeTab === 'settings' && (
            <div className="p-6">
              <div className="mb-6 border-b pb-4">
                <h2 className="text-xl font-bold text-slate-800">
                  Tetapan Pangkalan Data
                </h2>
                <p className="text-slate-500 mt-1">
                  Daftar kelas baru dan masukkan senarai nama murid di sini.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
                  <h3 className="font-bold text-lg text-blue-800 mb-4">
                    Daftar Kelas & Murid Pukal
                  </h3>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      Nama Kelas
                    </label>
                    <input
                      type="text"
                      value={newClassName}
                      onChange={(e) =>
                        setNewClassName(e.target.value.toUpperCase())
                      }
                      placeholder="Cth: 1 AMANAH"
                      className="w-full border border-slate-300 rounded p-2 focus:ring-blue-500 uppercase"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      Senarai Nama Murid
                    </label>
                    <textarea
                      value={bulkStudentInput}
                      onChange={(e) =>
                        setBulkStudentInput(e.target.value.toUpperCase())
                      }
                      rows="8"
                      placeholder="ABU BIN ALI&#10;SITI BINTI AHMAD"
                      className="w-full border border-slate-300 rounded p-2 focus:ring-blue-500 uppercase"
                    ></textarea>
                  </div>

                  <button
                    onClick={handleAddClassAndStudents}
                    disabled={!newClassName.trim() || !bulkStudentInput.trim()}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-2 px-4 rounded"
                  >
                    Simpan Kelas & Murid
                  </button>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-slate-800 mb-4">
                    Senarai Kelas Sedia Ada
                  </h3>
                  {classes.length === 0 ? (
                    <div className="text-slate-500 text-center p-6 border border-dashed rounded-lg">
                      Tiada kelas dijumpai.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {classes.map((c) => {
                        const count = studentsData.filter(
                          (s) => s.class === c
                        ).length;
                        return (
                          <div
                            key={c}
                            className="border border-slate-200 rounded-lg overflow-hidden"
                          >
                            <div className="bg-slate-100 p-3 font-semibold text-slate-700 flex justify-between items-center">
                              <span>Kelas: {c}</span>
                              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                {count} Murid
                              </span>
                            </div>
                            <div className="max-h-48 overflow-y-auto p-2">
                              {studentsData
                                .filter((s) => s.class === c)
                                .map((st, i) => (
                                  <div
                                    key={st.id}
                                    className="flex justify-between items-center py-1 px-2 hover:bg-slate-50 border-b border-slate-100 text-sm"
                                  >
                                    <span>
                                      {i + 1}. {st.name}
                                    </span>
                                    <button
                                      onClick={() => handleDeleteStudent(st.id)}
                                      className="text-red-400 hover:text-red-600 p-1"
                                    >
                                      <TrashIcon />
                                    </button>
                                  </div>
                                ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 bg-slate-50 p-5 rounded-lg border border-slate-200">
                <h3 className="font-bold text-lg text-blue-800 mb-4">
                  Pengurusan Matapelajaran
                </h3>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <input
                    type="text"
                    value={newSubjectName}
                    onChange={(e) =>
                      setNewSubjectName(e.target.value.toUpperCase())
                    }
                    placeholder="Contoh: RBT, SEJARAH"
                    className="flex-1 border border-slate-300 rounded p-2 uppercase"
                  />
                  <button
                    onClick={handleAddSubject}
                    disabled={!newSubjectName.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-2 px-6 rounded"
                  >
                    Tambah Subjek
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((sub) => (
                    <div
                      key={sub}
                      className="bg-white border border-slate-300 py-1.5 px-4 rounded-full flex items-center gap-3 text-sm font-semibold shadow-sm"
                    >
                      {sub}
                      {subjects.length > 1 && (
                        <button
                          onClick={() => handleDeleteSubject(sub)}
                          className="text-slate-400 hover:text-red-500 text-lg leading-none"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB KEMASUKAN DATA */}
          {activeTab === 'entry' && (
            <div className="p-4 md:p-6">
              {classes.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                  <SettingsIcon className="mx-auto h-12 w-12 mb-4 text-slate-300" />
                  <p className="text-lg font-medium text-slate-700">
                    Sistem masih kosong.
                  </p>
                  <p>
                    Sila ke tab <strong>Tetapan Sistem</strong> untuk mendaftar
                    kelas dan murid terlebih dahulu.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 border-b pb-4 gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">
                        Kemasukan Tahap Penguasaan (TP)
                      </h2>
                      <p className="text-slate-500 mt-1">
                        Kelas:{' '}
                        <span className="font-semibold">{selectedClass}</span> |
                        Subjek:{' '}
                        <span className="font-semibold">{selectedSubject}</span>
                      </p>
                    </div>
                    <div className="text-sm bg-blue-100 text-blue-800 py-1 px-3 rounded-full font-medium shrink-0">
                      Murid Dinilai: {analysisStats.assessed} /{' '}
                      {analysisStats.total}
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200">
                          <th className="p-3 font-semibold text-slate-700 w-16 text-center hidden md:table-cell">
                            Bil
                          </th>
                          <th className="p-3 font-semibold text-slate-700">
                            Nama Murid
                          </th>
                          <th className="p-3 font-semibold text-slate-700 w-32 md:w-48 text-center">
                            Tahap Penguasaan
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentStudents.length === 0 ? (
                          <tr>
                            <td
                              colSpan="3"
                              className="text-center p-8 text-slate-500"
                            >
                              Tiada murid dalam kelas ini.
                            </td>
                          </tr>
                        ) : (
                          currentStudents.map((student, index) => {
                            const key = `${selectedClass}_${selectedSubject}_${student.id}`;
                            const currentValue = tpData[key] || '';
                            return (
                              <tr
                                key={student.id}
                                className="hover:bg-blue-50 transition-colors"
                              >
                                <td className="p-3 text-center text-slate-500 hidden md:table-cell">
                                  {index + 1}
                                </td>
                                <td className="p-3 font-medium text-slate-700 text-sm md:text-base">
                                  {student.name}
                                </td>
                                <td className="p-3">
                                  <select
                                    value={currentValue}
                                    onChange={(e) =>
                                      handleTpChange(student.id, e.target.value)
                                    }
                                    className={`w-full border rounded p-2 text-center font-medium shadow-sm cursor-pointer outline-none focus:ring-2 focus:ring-blue-500 ${
                                      currentValue === '6'
                                        ? 'bg-green-100 text-green-800 border-green-300'
                                        : ''
                                    } ${
                                      currentValue === '5'
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                        : ''
                                    } ${
                                      currentValue === '4'
                                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                                        : ''
                                    } ${
                                      currentValue === '3'
                                        ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                                        : ''
                                    } ${
                                      currentValue === '2' ||
                                      currentValue === '1'
                                        ? 'bg-red-100 text-red-800 border-red-300'
                                        : ''
                                    } ${
                                      !currentValue
                                        ? 'bg-white border-slate-300'
                                        : ''
                                    }`}
                                  >
                                    <option value="">- Pilih TP -</option>
                                    <option value="1">TP 1</option>
                                    <option value="2">TP 2</option>
                                    <option value="3">TP 3</option>
                                    <option value="4">TP 4</option>
                                    <option value="5">TP 5</option>
                                    <option value="6">TP 6</option>
                                    <option value="TH">Tidak Hadir (TH)</option>
                                  </select>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB ANALISIS */}
          {activeTab === 'analysis' && (
            <div className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b pb-4 gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Analisis Matapelajaran
                  </h2>
                  <p className="text-slate-500 mt-1">
                    Sedia untuk dicetak dan dieksport.
                  </p>
                </div>
                {classes.length > 0 && (
                  <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    <button
                      onClick={handleExportCSV}
                      className="flex justify-center items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded transition-colors shadow-sm text-sm"
                    >
                      <DownloadIcon /> Eksport Excel
                    </button>
                    <button
                      onClick={handlePrint}
                      className="flex justify-center items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-medium py-2 px-4 rounded transition-colors shadow-sm text-sm"
                    >
                      <PrinterIcon /> Cetak Kelas
                    </button>
                    <button
                      onClick={handlePrintSubject}
                      className="flex justify-center items-center gap-2 bg-blue-800 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors shadow-sm text-sm"
                    >
                      <PrinterIcon /> Cetak Semua Kelas
                    </button>
                  </div>
                )}
              </div>

              {classes.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  Tiada data untuk dianalisis.
                </div>
              ) : (
                <>
                  <div style={{ display: 'none' }}>
                    <div ref={printAreaRef}>
                      <div className="print-header">
                        <div className="print-title">
                          LAPORAN ANALISIS PENTAKSIRAN BILIK DARJAH (PBD)
                        </div>
                        <div className="print-subtitle">SEKOLAH KEBANGSAAN</div>
                      </div>
                      <div className="info-grid">
                        <div className="info-item">
                          <span className="info-label">Mata Pelajaran</span>:{' '}
                          {selectedSubject}
                        </div>
                        <div className="info-item">
                          <span className="info-label">Kelas</span>:{' '}
                          {selectedClass}
                        </div>
                        <div className="info-item">
                          <span className="info-label">Tarikh Cetakan</span>:{' '}
                          {new Date().toLocaleDateString('ms-MY')}
                        </div>
                        <div className="info-item">
                          <span className="info-label">Nama Guru</span>:
                          _______________________
                        </div>
                      </div>
                      <div className="summary-grid">
                        <div className="summary-box">
                          <div className="summary-title">Jumlah Murid</div>
                          <div className="summary-val">
                            {analysisStats.total}
                          </div>
                        </div>
                        <div className="summary-box">
                          <div className="summary-title">Telah Ditaksir</div>
                          <div className="summary-val">
                            {analysisStats.assessed}
                          </div>
                        </div>
                        <div className="summary-box">
                          <div className="summary-title">Menguasai (MTM)</div>
                          <div className="summary-val">
                            {analysisStats.mtm} (
                            {analysisStats.assessed
                              ? Math.round(
                                  (analysisStats.mtm / analysisStats.assessed) *
                                    100
                                )
                              : 0}
                            %)
                          </div>
                        </div>
                        <div className="summary-box">
                          <div className="summary-title">Belum MTM</div>
                          <div className="summary-val">
                            {analysisStats.xmtm} (
                            {analysisStats.assessed
                              ? Math.round(
                                  (analysisStats.xmtm /
                                    analysisStats.assessed) *
                                    100
                                )
                              : 0}
                            %)
                          </div>
                        </div>
                      </div>
                      <div
                        className="print-subtitle"
                        style={{ fontWeight: 'bold', marginTop: '30px' }}
                      >
                        SENARAI PENCAPAIAN TAHAP PENGUASAAN MURID
                      </div>
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: '5%' }}>Bil</th>
                            <th style={{ width: '75%' }}>Nama Murid</th>
                            <th style={{ width: '20%' }}>Tahap Penguasaan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentStudents.map((student, index) => {
                            const key = `${selectedClass}_${selectedSubject}_${student.id}`;
                            const tpVal = tpData[key] || 'Belum Ditaksir';
                            return (
                              <tr key={student.id}>
                                <td className="center">{index + 1}</td>
                                <td>{student.name}</td>
                                <td
                                  className="center"
                                  style={{ fontWeight: 'bold' }}
                                >
                                  {tpVal !== 'TH' && tpVal !== 'Belum Ditaksir'
                                    ? `TP ${tpVal}`
                                    : tpVal}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <br />
                      <br />
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginTop: '50px',
                          width: '80%',
                          margin: '0 auto',
                        }}
                      >
                        <div style={{ textAlign: 'center' }}>
                          <div>Disediakan Oleh,</div>
                          <br />
                          <br />
                          <br />
                          <div>
                            ..........................................................
                          </div>
                          <div>(Tandatangan Guru Mata Pelajaran)</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div>Disahkan Oleh,</div>
                          <br />
                          <br />
                          <br />
                          <div>
                            ..........................................................
                          </div>
                          <div>(Guru Besar / PK Pentadbiran)</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-center shadow-sm">
                      <div className="text-slate-500 text-xs md:text-sm font-semibold mb-1">
                        Jumlah Murid
                      </div>
                      <div className="text-2xl md:text-3xl font-bold text-slate-800">
                        {analysisStats.total}
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-center shadow-sm">
                      <div className="text-slate-500 text-xs md:text-sm font-semibold mb-1">
                        Telah Ditaksir
                      </div>
                      <div className="text-2xl md:text-3xl font-bold text-blue-600">
                        {analysisStats.assessed}
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center shadow-sm">
                      <div className="text-green-700 text-xs md:text-sm font-semibold mb-1">
                        Menguasai (MTM)
                      </div>
                      <div className="text-2xl md:text-3xl font-bold text-green-700">
                        {analysisStats.mtm}{' '}
                        <span className="text-sm font-medium ml-1">
                          (
                          {analysisStats.assessed
                            ? Math.round(
                                (analysisStats.mtm / analysisStats.assessed) *
                                  100
                              )
                            : 0}
                          %)
                        </span>
                      </div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center shadow-sm">
                      <div className="text-red-700 text-xs md:text-sm font-semibold mb-1">
                        Belum Menguasai
                      </div>
                      <div className="text-2xl md:text-3xl font-bold text-red-700">
                        {analysisStats.xmtm}{' '}
                        <span className="text-sm font-medium ml-1">
                          (
                          {analysisStats.assessed
                            ? Math.round(
                                (analysisStats.xmtm / analysisStats.assessed) *
                                  100
                              )
                            : 0}
                          %)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                      <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
                        <ChartIcon /> Taburan TP
                      </h3>
                      <div className="bg-slate-50 p-4 md:p-6 rounded-lg border border-slate-200 shadow-inner">
                        <div className="flex items-end h-48 gap-1 md:gap-2">
                          {[1, 2, 3, 4, 5, 6].map((tp) => {
                            const count = analysisStats.tpCounts[tp];
                            const percentage = analysisStats.assessed
                              ? (count / analysisStats.assessed) * 100
                              : 0;
                            let barColor = 'bg-blue-400';
                            if (tp <= 2) barColor = 'bg-red-400';
                            else if (tp >= 5) barColor = 'bg-green-400';
                            return (
                              <div
                                key={tp}
                                className="flex-1 flex flex-col justify-end items-center group relative"
                              >
                                <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-slate-800 text-white text-xs py-1 px-2 rounded transition-opacity z-10 whitespace-nowrap pointer-events-none">
                                  {count} Murid ({Math.round(percentage)}%)
                                </div>
                                <div
                                  className={`w-full max-w-[40px] rounded-t-md transition-all duration-700 ease-out shadow-sm ${barColor}`}
                                  style={{
                                    height: `${
                                      percentage === 0 ? 1 : percentage
                                    }%`,
                                  }}
                                ></div>
                                <div className="mt-2 text-xs md:text-sm font-semibold text-slate-600">
                                  TP{tp}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-700 mb-4">
                        Jadual Perincian
                      </h3>
                      <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
                        <table className="w-full text-center text-sm md:text-base">
                          <thead className="bg-slate-100 border-b border-slate-200">
                            <tr>
                              <th className="p-2 md:p-3 text-slate-700">
                                Tahap
                              </th>
                              <th className="p-2 md:p-3 text-slate-700">
                                Murid
                              </th>
                              <th className="p-2 md:p-3 text-slate-700">%</th>
                              <th className="p-2 md:p-3 text-slate-700">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {[6, 5, 4, 3, 2, 1].map((tp) => {
                              const count = analysisStats.tpCounts[tp];
                              const percentage = analysisStats.assessed
                                ? Math.round(
                                    (count / analysisStats.assessed) * 100
                                  )
                                : 0;
                              return (
                                <tr
                                  key={tp}
                                  className="hover:bg-slate-50 transition-colors"
                                >
                                  <td className="p-2 md:p-3 font-semibold text-slate-600">
                                    TP {tp}
                                  </td>
                                  <td className="p-2 md:p-3 font-medium">
                                    {count}
                                  </td>
                                  <td className="p-2 md:p-3">{percentage}%</td>
                                  <td className="p-2 md:p-3">
                                    {tp >= 3 ? (
                                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold tracking-wide">
                                        MTM
                                      </span>
                                    ) : (
                                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold tracking-wide">
                                        BELUM MTM
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
