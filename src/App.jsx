import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Upload, FileText, Scissors, Copy, Image as ImageIcon, FileSignature, Shield, Eye, Download, X, CheckCircle, AlertCircle, Zap, Layers, RotateCw, Type, Search, File, ArrowLeft, Server, AlertTriangle, Package, Settings as SettingsIcon } from 'lucide-react';
import JSZip from 'jszip';
import { API } from './config.js';

// Check if Python server is available
const checkServerHealth = async () => {
  try {
    const response = await fetch(API.health);
    const data = await response.json();
    return data.status === 'ok';
  } catch (error) {
    return false;
  }
};

// PDF.js for fallback
const loadPDFJS = async () => {
  if (window.pdfjsLib) return window.pdfjsLib;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      resolve(window.pdfjsLib);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

// jsPDF for fallback
const loadJsPDF = async () => {
  if (window.jspdf) return window.jspdf;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => resolve(window.jspdf);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const App = () => {
  const [currentView, setCurrentView] = useState('home');
  const [showSettings, setShowSettings] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(() => {
    // Load from localStorage, default to true (privacy ON)
    const saved = localStorage.getItem('privacyMode');
    return saved === null ? true : saved === 'true';
  });

  // Save privacy mode to localStorage
  useEffect(() => {
    localStorage.setItem('privacyMode', privacyMode);
  }, [privacyMode]);

  const features = [
    {
      id: 'unlock',
      name: 'Remove Password',
      description: 'Unlock password-protected PDFs',
      icon: Unlock,
      color: 'from-blue-500 to-cyan-500',
      available: true
    },
    {
      id: 'merge',
      name: 'Merge PDFs',
      description: 'Combine multiple PDFs into one',
      icon: Layers,
      color: 'from-purple-500 to-pink-500',
      available: false
    },
    {
      id: 'split',
      name: 'Split PDF',
      description: 'Extract pages from PDF',
      icon: Scissors,
      color: 'from-green-500 to-emerald-500',
      available: false
    },
    {
      id: 'compress',
      name: 'Compress PDF',
      description: 'Reduce PDF file size',
      icon: Copy,
      color: 'from-orange-500 to-red-500',
      available: false
    },
    {
      id: 'convert',
      name: 'PDF to Image',
      description: 'Convert pages to images',
      icon: ImageIcon,
      color: 'from-yellow-500 to-orange-500',
      available: false
    },
    {
      id: 'sign',
      name: 'Sign PDF',
      description: 'Add digital signatures',
      icon: FileSignature,
      color: 'from-indigo-500 to-blue-500',
      available: false
    },
    {
      id: 'protect',
      name: 'Add Password',
      description: 'Protect PDF with password',
      icon: Shield,
      color: 'from-red-500 to-pink-500',
      available: false
    },
    {
      id: 'rotate',
      name: 'Rotate Pages',
      description: 'Rotate PDF pages',
      icon: RotateCw,
      color: 'from-teal-500 to-cyan-500',
      available: false
    },
    {
      id: 'text',
      name: 'Extract Text',
      description: 'Extract text from PDF',
      icon: Type,
      color: 'from-violet-500 to-purple-500',
      available: false
    },
    {
      id: 'search',
      name: 'Search PDF',
      description: 'Search text in PDF',
      icon: Search,
      color: 'from-pink-500 to-rose-500',
      available: false
    },
    {
      id: 'watermark',
      name: 'Add Watermark',
      description: 'Add text or image watermark',
      icon: FileText,
      color: 'from-cyan-500 to-blue-500',
      available: false
    },
    {
      id: 'metadata',
      name: 'Edit Metadata',
      description: 'Modify PDF properties',
      icon: File,
      color: 'from-amber-500 to-yellow-500',
      available: false
    }
  ];

  const handleFeatureClick = (featureId) => {
    if (featureId === 'unlock') {
      setCurrentView('unlock');
    } else {
      alert('This feature is coming soon!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {currentView === 'home' ? (
        <HomePage 
          features={features} 
          onFeatureClick={handleFeatureClick}
          onOpenSettings={() => setShowSettings(true)}
          privacyMode={privacyMode}
        />
      ) : (
        <PasswordUnlocker 
          onBack={() => setCurrentView('home')}
          privacyMode={privacyMode}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {showSettings && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          privacyMode={privacyMode}
          onPrivacyModeChange={setPrivacyMode}
        />
      )}
    </div>
  );
};

const HomePage = ({ features, onFeatureClick, onOpenSettings, privacyMode }) => {
  return (
    <div className="relative overflow-hidden">
      {/* Header with Settings */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex justify-end">
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-700 border border-slate-700/50 rounded-xl transition-all group"
          >
            <SettingsIcon className="w-5 h-5 text-slate-400 group-hover:text-white group-hover:rotate-45 transition-all duration-300" />
            <span className="text-sm text-slate-400 group-hover:text-white">Settings</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-500/20 to-pink-500/20 rounded-full blur-3xl -z-10"></div>
        
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl mb-6 backdrop-blur-sm border border-blue-500/20">
            <Zap className="w-6 h-6 text-blue-400 mr-2" />
            <span className="text-sm font-medium text-blue-300">Powerful PDF Tools</span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
            PDF Commander
          </h1>
          
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
            Professional-grade PDF tools for your browser.
            <span className="block mt-2 text-blue-400">Fast, secure, and flexible.</span>
          </p>

          <div className="flex items-center justify-center gap-2 text-sm text-slate-400 flex-wrap">
            {privacyMode ? (
              <>
                <Shield className="w-4 h-4 text-green-400" />
                <span>100% Browser-Based Processing</span>
                <span className="mx-2">•</span>
                <Lock className="w-4 h-4 text-green-400" />
                <span>Files Never Leave Your Device</span>
              </>
            ) : (
              <>
                <Server className="w-4 h-4 text-blue-400" />
                <span>Server Processing Enabled</span>
                <span className="mx-2">•</span>
                <CheckCircle className="w-4 h-4 text-blue-400" />
                <span>Better Quality with Text Preservation</span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {features.map((feature) => (
            <FeatureTile
              key={feature.id}
              feature={feature}
              onClick={() => onFeatureClick(feature.id)}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-16 border-t border-slate-700/50">
        <div className="text-center text-slate-400 text-sm">
          <p>
            {privacyMode 
              ? 'All processing happens in your browser. No uploads, no tracking.' 
              : 'Files processed on server for better quality. Check settings for privacy mode.'}
          </p>
        </div>
      </div>
    </div>
  );
};

const SettingsModal = ({ isOpen, onClose, privacyMode, onPrivacyModeChange }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
              <SettingsIcon className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">
          {/* Privacy Mode Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Privacy Mode
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Choose between privacy and quality
                </p>
              </div>
              
              {/* Toggle Switch */}
              <button
                onClick={() => onPrivacyModeChange(!privacyMode)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                  privacyMode ? 'bg-green-500' : 'bg-blue-500'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    privacyMode ? 'translate-x-1' : 'translate-x-7'
                  }`}
                />
              </button>
            </div>

            {/* Privacy ON */}
            <div className={`p-4 rounded-xl border-2 transition-all mb-4 ${
              privacyMode 
                ? 'bg-green-500/10 border-green-500/50' 
                : 'bg-slate-800/30 border-slate-700/30'
            }`}>
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${privacyMode ? 'bg-green-500/20' : 'bg-slate-700/50'}`}>
                  <Shield className={`w-5 h-5 ${privacyMode ? 'text-green-400' : 'text-slate-500'}`} />
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-2 ${privacyMode ? 'text-green-300' : 'text-slate-400'}`}>
                    Privacy Mode: ON {privacyMode && '✓'}
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className={privacyMode ? 'text-green-200' : 'text-slate-500'}>
                      <span className="font-medium">✓ 100% Browser-Based:</span> All processing happens locally in your browser
                    </p>
                    <p className={privacyMode ? 'text-green-200' : 'text-slate-500'}>
                      <span className="font-medium">✓ True Privacy:</span> Files never leave your device or get uploaded
                    </p>
                    <p className={privacyMode ? 'text-green-200' : 'text-slate-500'}>
                      <span className="font-medium">✓ No Tracking:</span> Zero data collection
                    </p>
                    <p className={privacyMode ? 'text-yellow-300' : 'text-slate-500'}>
                      <span className="font-medium">⚠ Trade-off:</span> PDFs converted to images (text won't be selectable)
                    </p>
                    <p className={privacyMode ? 'text-yellow-300' : 'text-slate-500'}>
                      <span className="font-medium">⚠ Trade-off:</span> Slightly larger file sizes
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy OFF */}
            <div className={`p-4 rounded-xl border-2 transition-all ${
              !privacyMode 
                ? 'bg-blue-500/10 border-blue-500/50' 
                : 'bg-slate-800/30 border-slate-700/30'
            }`}>
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${!privacyMode ? 'bg-blue-500/20' : 'bg-slate-700/50'}`}>
                  <Server className={`w-5 h-5 ${!privacyMode ? 'text-blue-400' : 'text-slate-500'}`} />
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-2 ${!privacyMode ? 'text-blue-300' : 'text-slate-400'}`}>
                    Privacy Mode: OFF {!privacyMode && '✓'}
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className={!privacyMode ? 'text-blue-200' : 'text-slate-500'}>
                      <span className="font-medium">✓ Better Quality:</span> Server processing preserves text and structure
                    </p>
                    <p className={!privacyMode ? 'text-blue-200' : 'text-slate-500'}>
                      <span className="font-medium">✓ Selectable Text:</span> Copy, search, and edit text in PDFs
                    </p>
                    <p className={!privacyMode ? 'text-blue-200' : 'text-slate-500'}>
                      <span className="font-medium">✓ Smaller Files:</span> Better compression
                    </p>
                    <p className={!privacyMode ? 'text-yellow-300' : 'text-slate-500'}>
                      <span className="font-medium">⚠ Trade-off:</span> Files temporarily uploaded to server for processing
                    </p>
                    <p className={!privacyMode ? 'text-yellow-300' : 'text-slate-500'}>
                      <span className="font-medium">⚠ Trade-off:</span> Requires server connection (localhost or deployed)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Box */}
            <div className="mt-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
              <p className="text-sm text-slate-300">
                <span className="font-semibold">💡 Recommendation:</span> Use Privacy Mode ON for sensitive documents. 
                Turn it OFF when you need text preservation and don't mind temporary server processing.
              </p>
            </div>
          </div>

          {/* Future Settings Placeholder */}
          <div className="pt-6 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-400 mb-3">Other Settings (Coming Soon)</h3>
            <div className="space-y-2 text-sm text-slate-500">
              <p>• Auto-download after processing</p>
              <p>• Dark/Light theme toggle</p>
              <p>• Default file naming preferences</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-slate-900 border-t border-slate-700 p-6">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};

const FeatureTile = ({ feature, onClick }) => {
  const Icon = feature.icon;
  
  return (
    <button
      onClick={onClick}
      disabled={!feature.available}
      className={`
        group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300
        ${feature.available 
          ? 'bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/50 hover:border-blue-500/50 cursor-pointer hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20' 
          : 'bg-slate-800/30 border border-slate-700/30 cursor-not-allowed opacity-60'
        }
        backdrop-blur-sm
      `}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
      
      <div className={`relative inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-6 h-6 text-white" />
      </div>

      <div className="relative">
        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-300 transition-colors">
          {feature.name}
        </h3>
        <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
          {feature.description}
        </p>

        {!feature.available && (
          <div className="absolute top-0 right-0">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-700/50 text-slate-400">
              Coming Soon
            </span>
          </div>
        )}
      </div>

      {feature.available && (
        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300 -z-10`}></div>
      )}
    </button>
  );
};

const PasswordUnlocker = ({ onBack, privacyMode, onOpenSettings }) => {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [batchFiles, setBatchFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [serverAvailable, setServerAvailable] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    checkServerHealth().then(setServerAvailable);
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      f => f.type === 'application/pdf'
    );
    
    if (droppedFiles.length > 0) {
      if (batchMode) {
        addBatchFiles(droppedFiles);
      } else {
        setFile(droppedFiles[0]);
      }
    }
  };

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (batchMode) {
      addBatchFiles(selectedFiles);
    } else if (selectedFiles.length > 0) {
      setFile(selectedFiles[0]);
    }
  };

  const addBatchFiles = (newFiles) => {
    const filesWithMeta = newFiles.map(f => ({
      file: f,
      id: Math.random().toString(36),
      name: f.name,
      size: f.size,
      password: '',
      status: 'pending',
      error: null,
      result: null
    }));
    setBatchFiles(prev => [...prev, ...filesWithMeta]);
  };

  const removeBatchFile = (id) => {
    setBatchFiles(prev => prev.filter(f => f.id !== id));
  };

  const updateBatchPassword = (id, pwd) => {
    setBatchFiles(prev => prev.map(f => 
      f.id === id ? { ...f, password: pwd } : f
    ));
  };

  const unlockWithServer = async (fileObj, pwd) => {
    const formData = new FormData();
    formData.append('file', fileObj);
    formData.append('password', pwd);

    const response = await fetch(API.unlock, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Server error');
    }

    return await response.blob();
  };

  const unlockWithImages = async (fileObj, pwd) => {
    const pdfjsLib = await loadPDFJS();
    const jspdf = await loadJsPDF();
    const arrayBuffer = await fileObj.arrayBuffer();
    
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      password: pwd
    });

    const pdfDoc = await loadingTask.promise;
    const { jsPDF } = jspdf;
    const newPdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 });
      
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport }).promise;
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      
      if (pageNum > 1) newPdf.addPage();
      
      const pdfWidth = newPdf.internal.pageSize.getWidth();
      const pdfHeight = newPdf.internal.pageSize.getHeight();
      const ratio = Math.min(pdfWidth / viewport.width, pdfHeight / viewport.height);
      const w = viewport.width * ratio;
      const h = viewport.height * ratio;
      const x = (pdfWidth - w) / 2;
      const y = (pdfHeight - h) / 2;

      newPdf.addImage(imgData, 'JPEG', x, y, w, h);
    }

    return newPdf.output('blob');
  };

  const unlockSingle = async () => {
    if (!file || !password) return;
    
    setProcessing(true);
    setResult(null);

    try {
      let blob, method;

      // Privacy mode ON: Always use browser
      // Privacy mode OFF: Try server, fallback to browser
      if (privacyMode) {
        blob = await unlockWithImages(file, password);
        method = 'browser';
      } else {
        if (serverAvailable) {
          try {
            blob = await unlockWithServer(file, password);
            method = 'server';
          } catch (err) {
            console.warn('Server failed, falling back to browser method:', err);
            blob = await unlockWithImages(file, password);
            method = 'browser';
          }
        } else {
          blob = await unlockWithImages(file, password);
          method = 'browser';
        }
      }

      setResult({
        blob,
        name: file.name.replace('.pdf', '_unlocked.pdf'),
        method,
        size: blob.size
      });

    } catch (error) {
      let msg = 'Failed to unlock PDF';
      if (error.name === 'PasswordException' || error.message.includes('password')) {
        msg = 'Incorrect password';
      }
      alert(msg + ': ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const unlockBatch = async () => {
    setProcessing(true);

    for (let fileData of batchFiles) {
      if (fileData.status === 'success') continue;

      setBatchFiles(prev => prev.map(f => 
        f.id === fileData.id ? { ...f, status: 'processing' } : f
      ));

      try {
        const pwd = fileData.password || password;
        if (!pwd) throw new Error('Password required');

        let blob, method;

        if (privacyMode) {
          blob = await unlockWithImages(fileData.file, pwd);
          method = 'browser';
        } else {
          if (serverAvailable) {
            try {
              blob = await unlockWithServer(fileData.file, pwd);
              method = 'server';
            } catch {
              blob = await unlockWithImages(fileData.file, pwd);
              method = 'browser';
            }
          } else {
            blob = await unlockWithImages(fileData.file, pwd);
            method = 'browser';
          }
        }

        setBatchFiles(prev => prev.map(f => 
          f.id === fileData.id 
            ? { ...f, status: 'success', result: { blob, method }, error: null }
            : f
        ));

      } catch (error) {
        setBatchFiles(prev => prev.map(f => 
          f.id === fileData.id 
            ? { ...f, status: 'error', error: error.message }
            : f
        ));
      }
    }

    setProcessing(false);
  };

  const downloadSingle = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadBatchAsZip = async () => {
    const successful = batchFiles.filter(f => f.status === 'success');
    if (successful.length === 0) return;

    const zip = new JSZip();
    successful.forEach(f => {
      zip.file(f.name.replace('.pdf', '_unlocked.pdf'), f.result.blob);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unlocked_pdfs.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setFile(null);
    setPassword('');
    setResult(null);
    setBatchFiles([]);
  };

  const successCount = batchFiles.filter(f => f.status === 'success').length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-slate-900/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500">
                <Unlock className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold">Remove Password</h2>
            </div>

            <button
              onClick={onOpenSettings}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <SettingsIcon className="w-5 h-5 text-slate-400 hover:text-white" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Privacy Mode Status */}
        {privacyMode ? (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-xl flex items-center gap-3">
            <Shield className="w-5 h-5 text-green-400" />
            <div className="flex-1">
              <p className="text-sm text-green-300">
                <span className="font-semibold">Privacy Mode Active</span> - All processing in browser
              </p>
            </div>
            <button
              onClick={onOpenSettings}
              className="text-xs text-green-300 hover:text-green-200 underline"
            >
              Change
            </button>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/50 rounded-xl flex items-start gap-3">
            <Server className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-blue-300 mb-1">
                <span className="font-semibold">Server Processing Enabled</span> - Better quality with text preservation
              </p>
              {serverAvailable === false && (
                <p className="text-xs text-yellow-300">
                  ⚠ Server offline - will use browser method automatically
                </p>
              )}
            </div>
            <button
              onClick={onOpenSettings}
              className="text-xs text-blue-300 hover:text-blue-200 underline"
            >
              Change
            </button>
          </div>
        )}

        {/* Mode Toggle */}
        <div className="mb-6 flex items-center justify-center gap-4">
          <button
            onClick={() => { setBatchMode(false); setBatchFiles([]); }}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              !batchMode
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            Single PDF
          </button>
          <button
            onClick={() => { setBatchMode(true); setFile(null); setResult(null); }}
            className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
              batchMode
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <Package className="w-5 h-5" />
            Multiple PDFs
          </button>
        </div>

        {/* Upload Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-2xl p-12 mb-6 text-center transition-all
            ${dragActive 
              ? 'border-blue-500 bg-blue-500/10 scale-105' 
              : 'border-slate-700 bg-slate-800/30'
            }
          `}
        >
          <input
            type="file"
            accept=".pdf"
            multiple={batchMode}
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          
          <Upload className="w-16 h-16 mx-auto mb-4 text-slate-400" />
          <h3 className="text-xl font-semibold mb-2">
            {batchMode ? 'Drop multiple PDFs here' : 'Drop your PDF here'}
          </h3>
          <p className="text-slate-400 mb-6">or click to browse</p>
          
          <label htmlFor="file-upload">
            <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-xl cursor-pointer hover:shadow-lg transition-all">
              <Upload className="w-5 h-5 mr-2" />
              Select {batchMode ? 'Files' : 'File'}
            </span>
          </label>
        </div>

        {/* Single PDF Mode */}
        {!batchMode && file && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
              <div className="flex items-center gap-4 mb-4">
                <FileText className="w-8 h-8 text-blue-400" />
                <div className="flex-1">
                  <h3 className="font-semibold text-white">{file.name}</h3>
                  <p className="text-sm text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter PDF password"
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={unlockSingle}
                disabled={processing || !password}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Unlock className="w-5 h-5" />
                    Unlock PDF
                  </>
                )}
              </button>

              {result && (
                <button
                  onClick={downloadSingle}
                  className="flex items-center gap-2 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
                >
                  <Download className="w-5 h-5" />
                  Download
                </button>
              )}

              <button
                onClick={clearAll}
                className="px-6 py-4 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-all"
              >
                Clear
              </button>
            </div>

            {result && (
              <div className="p-4 bg-green-500/10 border border-green-500/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  <div>
                    <p className="font-semibold text-green-300">PDF Unlocked Successfully!</p>
                    <p className="text-sm text-green-200/80">
                      {result.method === 'server' 
                        ? '✓ Text preserved (server processing)' 
                        : '⚠ Image format (browser processing)'}
                      {' • '}
                      {(result.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Batch Mode */}
        {batchMode && batchFiles.length > 0 && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
              <h3 className="font-semibold mb-4">Global Password (optional)</h3>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Use same password for all"
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {batchFiles.map(f => (
                <BatchFileItem
                  key={f.id}
                  fileData={f}
                  onRemove={removeBatchFile}
                  onPasswordChange={updateBatchPassword}
                />
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={unlockBatch}
                disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Unlock className="w-5 h-5" />
                    Unlock All ({batchFiles.length})
                  </>
                )}
              </button>

              {successCount > 0 && (
                <button
                  onClick={downloadBatchAsZip}
                  className="flex items-center gap-2 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
                >
                  <Package className="w-5 h-5" />
                  Download ZIP ({successCount})
                </button>
              )}

              <button
                onClick={clearAll}
                className="px-6 py-4 bg-slate-700 text-white rounded-xl hover:bg-slate-600"
              >
                Clear All
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const EyeOff = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

const BatchFileItem = ({ fileData, onRemove, onPasswordChange }) => {
  const getStatusIcon = () => {
    switch (fileData.status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'processing':
        return <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>;
      default:
        return <FileText className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = () => {
    switch (fileData.status) {
      case 'success':
        return 'border-green-500/50 bg-green-500/10';
      case 'error':
        return 'border-red-500/50 bg-red-500/10';
      case 'processing':
        return 'border-blue-500/50 bg-blue-500/10';
      default:
        return 'border-slate-700/50 bg-slate-800/30';
    }
  };

  return (
    <div className={`rounded-xl p-4 border transition-all ${getStatusColor()}`}>
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          {getStatusIcon()}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-white truncate">{fileData.name}</h4>
          {fileData.status === 'error' && (
            <p className="text-sm text-red-400">{fileData.error}</p>
          )}
          {fileData.status === 'success' && (
            <p className="text-sm text-green-400">
              {fileData.result.method === 'server' ? '✓ Text preserved' : '⚠ Image format'}
            </p>
          )}
          {fileData.status === 'pending' && (
            <input
              type="password"
              value={fileData.password}
              onChange={(e) => onPasswordChange(fileData.id, e.target.value)}
              placeholder="Individual password (optional)"
              className="mt-2 w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>

        <button
          onClick={() => onRemove(fileData.id)}
          className="p-2 rounded-lg bg-slate-700 hover:bg-red-600 text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default App;