import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import UploadZone from './components/UploadZone';
import UploadQueue from './components/UploadQueue';
import DocumentLibrary from './components/DocumentLibrary';

// Utility function to format file sizes
const formatBytes = (bytes, decimals = 1) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const API_BASE = 'http://localhost:5000';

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
  const [showBanner, setShowBanner] = useState(false);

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
      const response = await fetch(`${API_BASE}/api/documents`);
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

      xhr.open('POST', `${API_BASE}/api/documents`);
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
      const response = await fetch(`${API_BASE}/api/documents/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setDocuments(prev => prev.filter(doc => (doc._id || doc.id) !== id));
        addNotification('Document Deleted', `"${name}" was deleted from your library.`, 'warning');
      } else {
        addNotification('Delete Error', `Failed to delete "${name}" from server.`, 'warning');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      addNotification('Connection Error', `Could not connect to database to delete "${name}".`, 'warning');
    }
  };

  // Library Action: Trigger Direct File Stream Download (pop-up blocker proof)
  const handleDownloadDoc = (id, name) => {
    addNotification('Download Initiated', `Downloading ${name}...`, 'success');
    const link = document.createElement('a');
    link.href = `${API_BASE}/api/documents/${id}/download`;
    link.setAttribute('download', name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      <Header 
        shakeBell={shakeBell}
        unreadNotifCount={unreadNotifCount}
        showNotifDropdown={showNotifDropdown}
        setShowNotifDropdown={setShowNotifDropdown}
        notifications={notifications}
        clearNotifs={clearNotifs}
        markNotifsAsRead={markNotifsAsRead}
        dropdownRef={dropdownRef}
      />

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
          
          {/* DRAG & DROP AREA */}
          <UploadZone 
            dragActive={dragActive}
            handleDrag={handleDrag}
            handleDrop={handleDrop}
            fileInputRef={fileInputRef}
            handleFiles={handleFiles}
          />

          {/* UPLOAD QUEUE */}
          {uploadQueue.length > 0 && (
            <UploadQueue 
              uploadQueue={uploadQueue}
              clearQueue={clearQueue}
              cancelQueueItem={cancelQueueItem}
              formatBytes={formatBytes}
            />
          )}

          {/* DOCUMENT LIBRARY */}
          <DocumentLibrary 
            documents={documents}
            filteredDocs={filteredDocs}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            handleDownloadDoc={handleDownloadDoc}
            handleDeleteDoc={handleDeleteDoc}
            formatBytes={formatBytes}
          />
        </div>
      </main>

    </div>
  );
}

export default App;
