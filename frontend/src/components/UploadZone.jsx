import React from 'react';
import { FileUp } from 'lucide-react';

function UploadZone({
  dragActive,
  handleDrag,
  handleDrop,
  fileInputRef,
  handleFiles
}) {
  return (
    <div 
      className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer select-none transition-all duration-200 bg-white ${
        dragActive 
          ? 'border-blue-500 bg-blue-50/40 shadow-inner' 
          : 'border-slate-200/80 shadow-sm hover:border-blue-400 hover:bg-slate-50/10 hover:shadow-md'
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
      
      <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all bg-blue-50/70 text-blue-500 border border-blue-100/30">
        <FileUp className="w-8 h-8" />
      </div>
      <p className="font-bold text-slate-700 text-lg mb-1">
        Drop files here or click to browse
      </p>
      <p className="text-xs text-slate-400 font-medium mb-5">
        Any file type · Up to 20 MB per file
      </p>
      
      <div className="flex justify-center gap-2 flex-wrap">
        <div className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 bg-white/80">
          Single file
        </div>
        <div className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 bg-white/80">
          Bulk upload
        </div>
        <div className="inline-flex items-center rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100/50">
          Try 4+ files to trigger notifications
        </div>
      </div>
    </div>
  );
}

export default UploadZone;
