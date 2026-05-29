import React from 'react';
import { X } from 'lucide-react';

function UploadQueue({
  uploadQueue,
  clearQueue,
  cancelQueueItem,
  formatBytes
}) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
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
      
      <div className="space-y-2.5">
        {uploadQueue.map((item) => (
          <div 
            key={item.id} 
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 ${
              item.status === 'completed' 
                ? 'bg-green-50/50 border-green-200/40' 
                : 'bg-slate-50/40 border-slate-100 shadow-xs'
            }`}
          >
            {/* Status Icon */}
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              item.status === 'completed' ? 'bg-green-100' : 'bg-slate-100'
            }`}>
              {item.status === 'completed' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle-check-big w-4 h-4 text-green-600" aria-hidden="true">
                  <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                  <path d="m9 11 3 3L22 4"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-up w-4 h-4 text-slate-400" aria-hidden="true">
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
                <span className="text-xs text-slate-400 font-medium shrink-0">{formatBytes(item.size)}</span>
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
  );
}

export default UploadQueue;
