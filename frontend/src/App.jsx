import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  FileUp, 
  Bell, 
  Upload, 
  Info, 
  Check, 
  X, 
  FileText, 
  Download, 
  Trash2, 
  Search, 
  Filter, 
  Clock 
} from 'lucide-react';

// Utility function to format file sizes
const formatBytes = (bytes, decimals = 1) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

function App() {
  const [documents, setDocuments] = useState([]); // Database document library
  const [uploadQueue, setUploadQueue] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Welcome to SWS Document Hub',
      desc: 'Active MERN fullstack dashboard. Document uploads, lists, downloads, and deletes are fully synchronized with MongoDB and filesystem storage.',
      time: '12:00 PM',
      type: 'info',
      read: false
    }
  ]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [showBanner, setShowBanner] = useState(true);

  // Bulk Upload states
  const [bulkUpload, setBulkUpload] = useState(null); // { total: 0, active: false }

  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);

  // ==========================================
  // BACKEND API CONNECTORS
  // ==========================================

  // 1. Fetch all documents from MongoDB on boot
  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents');
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      } else {
        console.error('Failed to fetch documents from server.');
      }
    } catch (error) {
      console.error('Network error fetching documents:', error);
      addNotification('Connection Error', 'Could not retrieve documents from MongoDB. Please check that backend and database are online.', 'warning');
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-dismiss bulk processing banner once all uploads are complete
  useEffect(() => {
    if (bulkUpload && bulkUpload.active) {
      const activeUploads = uploadQueue.filter(item => item.status === 'uploading').length;
      if (activeUploads === 0) {
        const timer = setTimeout(() => {
          setBulkUpload(null);
          addNotification('Bulk Upload Complete', 'Background processing of all documents finished successfully.', 'success');
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [uploadQueue, bulkUpload]);

  // Bell Shake triggers when new unread notification arrives
  const [shakeBell, setShakeBell] = useState(false);
  const triggerBellShake = () => {
    setShakeBell(true);
    setTimeout(() => setShakeBell(false), 800);
  };

  // Helper to add custom notifications
  const addNotification = (title, desc, type = 'info') => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setNotifications(prev => [
      {
        id: Date.now(),
        title,
        desc,
        time: timeStr,
        type,
        read: false
      },
      ...prev
    ]);
    triggerBellShake();
  };

  // Handle standard file upload simulation using real XHR requests for progress tracking
  const simulateFileUpload = (filesArray) => {
    filesArray.forEach((fileObj) => {
      const queueId = 'q-' + Math.random().toString(36).substr(2, 9);
      const newQueueItem = {
        id: queueId,
        name: fileObj.name,
        size: fileObj.size,
        progress: 0,
        status: 'uploading'
      };

      setUploadQueue(prev => [newQueueItem, ...prev]);

      const formData = new FormData();
      formData.append('file', fileObj);

      const xhr = new XMLHttpRequest();

      // Track active network progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = Math.round((e.loaded / e.total) * 100);
          setUploadQueue(prev => prev.map(item => 
            item.id === queueId ? { ...item, progress: percentComplete } : item
          ));
        }
      });

      // Handle server response load complete
      xhr.addEventListener('load', () => {
        if (xhr.status === 200 || xhr.status === 201) {
          setUploadQueue(prev => prev.map(item => 
            item.id === queueId ? { ...item, progress: 100, status: 'completed' } : item
          ));
          fetchDocuments(); // Reload database library
          addNotification('Upload Complete', `${fileObj.name} successfully imported to MongoDB.`, 'success');
        } else {
          setUploadQueue(prev => prev.map(item => 
            item.id === queueId ? { ...item, status: 'error' } : item
          ));
          addNotification('Upload Error', `Server rejected upload for ${fileObj.name}.`, 'warning');
        }
      });

      // Handle network exceptions
      xhr.addEventListener('error', () => {
        setUploadQueue(prev => prev.map(item => 
          item.id === queueId ? { ...item, status: 'error' } : item
        ));
        addNotification('Network Failure', `Connection lost during upload of ${fileObj.name}.`, 'warning');
      });

      xhr.open('POST', '/api/documents');
      xhr.send(formData);
    });
  };

  // Handle bulk upload flow (4 or more files)
  const simulateBulkUpload = (filesArray) => {
    setBulkUpload({
      total: filesArray.length,
      active: true
    });
    addNotification('Bulk Upload Initiated', `Processing background upload flow for ${filesArray.length} files.`, 'info');
    simulateFileUpload(filesArray);
  };

  // Central Drop/Upload File Entrypoint
  const handleFiles = (fileList) => {
    const filesArray = Array.from(fileList);
    if (filesArray.length === 0) return;

    // Filter out files above 20MB
    const validFiles = [];
    const oversizedFiles = [];
    filesArray.forEach(file => {
      if (file.size > 20 * 1024 * 1024) {
        oversizedFiles.push(file.name);
      } else {
        validFiles.push(file);
      }
    });

    if (oversizedFiles.length > 0) {
      addNotification('Oversized Files Rejected', `${oversizedFiles.length} file(s) exceeded the 20 MB limit.`, 'warning');
    }

    if (validFiles.length === 0) return;

    // Trigger either Single/Multi queue flow OR Bulk flow based on quantity
    if (validFiles.length >= 4) {
      simulateBulkUpload(validFiles);
    } else {
      simulateFileUpload(validFiles);
    }
  };

  // Drag-and-drop state triggers
  const [dragActive, setDragActive] = useState(false);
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
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const cancelQueueItem = (id) => {
    setUploadQueue(prev => prev.map(item => 
      item.id === id ? { ...item, status: 'cancelled', progress: 0 } : item
    ));
    setTimeout(() => {
      setUploadQueue(prev => prev.filter(item => item.id !== id));
    }, 1000);
  };

  const clearQueue = () => {
    setUploadQueue([]);
    addNotification('Queue Cleared', 'All items removed from the upload queue.', 'info');
  };

  // Library Action: Delete Document from filesystem + Database
  const handleDeleteDoc = async (id, name) => {
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setDocuments(prev => prev.filter(doc => doc.id !== id));
        addNotification('Document Deleted', `"${name}" was deleted from your library.`, 'warning');
      } else {
        addNotification('Delete Error', `Failed to delete "${name}" from server.`, 'warning');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      addNotification('Connection Error', `Could not connect to database to delete "${name}".`, 'warning');
    }
  };

  // Library Action: Trigger Direct File Stream Download
  const handleDownloadDoc = (id, name) => {
    addNotification('Download Initiated', `Downloading ${name}...`, 'success');
    window.open(`/api/documents/${id}/download`, '_blank');
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const markNotifsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifs = () => {
    setNotifications([]);
  };

  // Filter & Search computation
  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesType = true;
    if (selectedType !== 'all') {
      const ext = doc.name.split('.').pop().toLowerCase();
      if (selectedType === 'pdf') matchesType = ext === 'pdf';
      else if (selectedType === 'docx') matchesType = ext === 'docx';
      else if (selectedType === 'xlsx') matchesType = ext === 'xlsx';
      else if (selectedType === 'image') matchesType = ['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext);
      else matchesType = !['pdf', 'docx', 'xlsx', 'png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext);
    }
    
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Livvic'] text-slate-700 selection:bg-blue-100 selection:text-blue-800">
      
      {/* 1. STICKY HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-sm transition-all duration-300">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Back Button */}
            <a 
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium cursor-pointer"
              href="/"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </a>
            <div className="w-px h-5 bg-slate-200" />
            
            {/* Logo and Title */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 transform hover:scale-105 transition-transform duration-200">
                <FileUp className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-slate-800 tracking-tight text-base sm:text-lg">
                SWS AI Document Hub
              </span>
              <div className="items-center rounded-full border px-2.5 py-0.5 font-bold transition-colors border-transparent bg-blue-100/70 text-blue-700 text-[10px] tracking-wider hidden sm:inline-flex">
                LIVE DEMO
              </div>
            </div>
          </div>

          {/* Interactive Notifications Bell */}
          <div className="relative" ref={dropdownRef}>
            <button 
              className={`relative p-2.5 rounded-xl hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-all duration-200 ${shakeBell ? 'animate-bounce' : ''}`}
              aria-label="Notifications"
              onClick={() => {
                setShowNotifDropdown(!showNotifDropdown);
                markNotifsAsRead();
              }}
              id="notifications-bell-btn"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-4.5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 leading-none shadow-sm shadow-red-500/30 transform scale-100 animate-pulse">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Notification dropdown logs */}
            {showNotifDropdown && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white border border-slate-200/90 rounded-2xl shadow-xl z-50 overflow-hidden transform origin-top-right transition-all duration-300">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <h4 className="font-bold text-slate-800 text-sm">Activity Logs</h4>
                  {notifications.length > 0 && (
                    <button 
                      onClick={clearNotifs}
                      className="text-[11px] text-slate-400 hover:text-red-500 font-bold transition-colors uppercase tracking-wider"
                    >
                      Clear Log
                    </button>
                  )}
                </div>
                <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                      <Clock className="w-8 h-8 text-slate-300 stroke-1" />
                      <span>No activities registered yet.</span>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div key={notif.id} className="p-4 hover:bg-slate-50/40 transition-colors flex gap-3">
                        <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                          notif.type === 'success' ? 'bg-green-500' :
                          notif.type === 'warning' ? 'bg-orange-500' :
                          'bg-blue-500'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-semibold text-slate-800 text-xs truncate">{notif.title}</span>
                            <span className="text-[10px] text-slate-400 font-bold">{notif.time}</span>
                          </div>
                          <p className="text-slate-500 text-xs leading-relaxed">{notif.desc}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Special Bulk Upload Notification Banner */}
      {bulkUpload && bulkUpload.active && (
        <div className="bg-amber-500 text-white font-semibold text-sm py-3 px-6 flex items-center justify-center gap-2.5 transition-all duration-300 shadow-sm border-b border-amber-600/30">
          <svg className="w-4 h-4 text-white animate-spin shrink-0" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="tracking-wide font-medium">Upload in progress — processing {bulkUpload.total} files in the background...</span>
        </div>
      )}

      {/* 2. MAIN CONTENTS */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
        <div className="space-y-8 animate-fade-in">
          
          {/* Dismissible Alert Banner */}
          {showBanner && (
            <div className="flex items-start gap-3 text-sm text-blue-700 bg-blue-50/70 border border-blue-100 rounded-2xl px-5 py-4 shadow-sm relative transition-all duration-300">
              <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
              <div className="pr-6 leading-relaxed">
                <strong className="font-bold">Simulated Client-Side Engine</strong> — Upload <strong>1–3 files</strong> to monitor individual, per-file loaders and progress bars. Upload <strong>4 or more files</strong> simultaneously to inspect the consolidated bulk status notification logs.
              </div>
              <button 
                onClick={() => setShowBanner(false)}
                className="absolute top-3.5 right-4 p-1 hover:bg-blue-100 rounded-lg text-blue-500 transition-colors"
                aria-label="Dismiss alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* DRAG & DROP AREA */}
          <div 
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer select-none transition-all duration-200 ${
              dragActive 
                ? 'border-blue-500 bg-blue-50/40 shadow-inner' 
                : 'border-slate-200 hover:border-blue-400 hover:bg-blue-50/10'
            }`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            id="drag-drop-zone"
          >
            <input 
              ref={fileInputRef}
              multiple 
              className="hidden" 
              type="file" 
              onChange={(e) => handleFiles(e.target.files)}
            />
            
            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all bg-slate-100 text-slate-400 group-hover:scale-105 group-hover:bg-blue-50 group-hover:text-blue-500">
              <FileUp className="w-8 h-8" />
            </div>
            <p className="font-bold text-slate-700 text-lg mb-1">
              Drop files here or click to browse
            </p>
            <p className="text-xs text-slate-400 font-medium mb-5">
              PDF, Word, Excel, or Images · Up to 20 MB per file
            </p>
            
            <div className="flex justify-center gap-2 flex-wrap">
              <div className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 bg-white">
                Single File Upload
              </div>
              <div className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 bg-white">
                Multiple Queues
              </div>
              <div className="inline-flex items-center rounded-full border border-transparent px-3 py-1 text-xs font-semibold bg-blue-100/80 text-blue-700">
                Try 4+ files for Bulk Notification Flow
              </div>
            </div>
          </div>

          {/* UPLOAD QUEUE */}
          {uploadQueue.length > 0 && (
            <div className="space-y-3 animate-fade-in">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                  Upload Queue
                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-slate-200 text-slate-600">
                    {uploadQueue.filter(q => q.status === 'uploading').length} active
                  </span>
                </h3>
                <button 
                  onClick={clearQueue}
                  className="text-xs text-slate-400 hover:text-red-500 font-bold transition-colors cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              
              <div className="space-y-2">
                {uploadQueue.map((item) => (
                  <div 
                    key={item.id} 
                    className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors ${
                      item.status === 'completed' 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    {/* Status Icon */}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      item.status === 'completed' ? 'bg-green-100' : 'bg-slate-100'
                    }`}>
                      {item.status === 'completed' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-circle-check-big w-4 h-4 text-green-600" aria-hidden="true">
                          <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                          <path d="m9 11 3 3L22 4"></path>
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-file-up w-4 h-4 text-slate-400" aria-hidden="true">
                          <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path>
                          <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
                          <path d="M12 12v6"></path>
                          <path d="m15 15-3-3-3 3"></path>
                        </svg>
                      )}
                    </div>

                    {/* File Details & Progress bar */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-medium text-slate-700 truncate">{item.name}</span>
                        <span className="text-xs text-muted-foreground shrink-0">{formatBytes(item.size)}</span>
                      </div>
                      
                      {item.status === 'uploading' ? (
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-600 rounded-full transition-all duration-300 ease-out" 
                              style={{ width: `${item.progress}%` }} 
                            />
                          </div>
                          <span className="text-xs font-bold text-blue-600 shrink-0">{item.progress}%</span>
                        </div>
                      ) : item.status === 'completed' ? (
                        <p className="text-xs font-medium text-green-600">Upload complete</p>
                      ) : (
                        <p className="text-xs font-medium text-slate-400">Upload cancelled</p>
                      )}
                    </div>

                    {/* Cancel/Remove Action */}
                    <button 
                      onClick={() => cancelQueueItem(item.id)}
                      className="p-1 hover:bg-slate-100 rounded-lg transition-colors shrink-0 text-slate-400"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DOCUMENT LIBRARY */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                Document Library
                {documents.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-blue-100 text-blue-700">
                    {filteredDocs.length} {filteredDocs.length === 1 ? 'document' : 'documents'}
                  </span>
                )}
              </h3>

              {/* Library search and type selectors (only visible if we actually have documents) */}
              {documents.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search documents..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-1.5 w-48 sm:w-60 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                    />
                  </div>
                  
                  {/* Type Filter Select */}
                  <div className="relative flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2 py-1.5">
                    <Filter className="w-3 h-3 text-slate-400" />
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="text-xs font-bold text-slate-600 bg-transparent focus:outline-none cursor-pointer pr-1"
                    >
                      <option value="all">All types</option>
                      <option value="pdf">PDFs</option>
                      <option value="docx">Word</option>
                      <option value="xlsx">Sheets</option>
                      <option value="image">Images</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Documents Table list / Custom Empty state */}
            {filteredDocs.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-2xl shadow-sm transition-all duration-300">
                {/* Customillustrated empty tray outline icon */}
                <div className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-slate-100/70 border border-slate-200/20 text-slate-300">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-10 h-10 text-slate-300 stroke-[1.2]">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.008 1.24l.885 1.77a2.25 2.25 0 0 0 2.007 1.24h1.98a2.25 2.25 0 0 0 2.007-1.24l.885-1.77a2.25 2.25 0 0 1 2.007-1.24h3.86m-18 0h18a2.25 2.25 0 0 1 2.25 2.25v4.5A2.25 2.25 0 0 1 19.5 21h-15a2.25 2.25 0 0 1-2.25-2.25v-4.5a2.25 2.25 0 0 1 2.25-2.25m-18 0V9A2.25 2.25 0 0 1 4.5 6.75h15A2.25 2.25 0 0 1 21.75 9v4.5" />
                  </svg>
                </div>
                <p className="font-semibold text-slate-500 text-sm mb-1">
                  {documents.length === 0 ? "No documents yet" : "No matching documents found"}
                </p>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                  {documents.length === 0 
                    ? "Upload files above — they'll appear here once complete" 
                    : "Try adjusting your search criteria or reset filters."}
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm transition-all duration-300">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-200 text-left">
                        <th className="px-5 py-3.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Name</th>
                        <th className="px-5 py-3.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider hidden sm:table-cell">Size</th>
                        <th className="px-5 py-3.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider hidden md:table-cell">Uploaded at</th>
                        <th className="px-5 py-3.5 w-24"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDocs.map((doc) => (
                        <tr 
                          key={doc.id || doc._id} 
                          className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center shrink-0 ${
                                doc.type === 'PDF' ? 'bg-red-50 text-red-500' :
                                ['XLS', 'XLSX'].includes(doc.type) ? 'bg-green-50 text-green-600' :
                                ['DOC', 'DOCX'].includes(doc.type) ? 'bg-blue-50 text-blue-500' :
                                'bg-slate-50 text-slate-500'
                              }`}>
                                <FileText className="w-4.5 h-4.5" />
                              </div>
                              <span className="text-slate-800 font-bold block truncate max-w-[240px] sm:max-w-md">
                                {doc.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-500 font-medium hidden sm:table-cell">
                            {formatBytes(doc.size)}
                          </td>
                          <td className="px-5 py-3.5 text-slate-400 font-medium hidden md:table-cell">
                            {doc.uploadedAt}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button 
                                onClick={() => handleDownloadDoc(doc.id || doc._id, doc.name)}
                                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-800 transition-colors"
                                title="Download"
                              >
                                <Download className="w-4.5 h-4.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteDoc(doc.id || doc._id, doc.name)}
                                className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

    </div>
  );
}

export default App;
