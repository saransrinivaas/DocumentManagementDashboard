import React from 'react';
import { Search, Filter, Inbox, FileText, Download, Trash2 } from 'lucide-react';

function DocumentLibrary({
  documents,
  filteredDocs,
  searchQuery,
  setSearchQuery,
  selectedType,
  setSelectedType,
  handleDownloadDoc,
  handleDeleteDoc,
  formatBytes
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <h3 className="text-sm font-extrabold text-slate-800 flex items-baseline gap-2">
          Document Library
          {documents.length > 0 && (
            <span className="text-xs text-slate-400 font-normal">
              {filteredDocs.length} {filteredDocs.length === 1 ? 'document' : 'documents'}
            </span>
          )}
        </h3>

        {/* Library search and type selectors */}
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
        <div className="flex flex-col items-center justify-center p-12 py-16 text-center bg-white border border-slate-100 rounded-2xl shadow-sm transition-all duration-300">
          {/* Custom illustrated empty tray outline icon */}
          <div className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-slate-50 border border-slate-100/60 text-slate-350">
            <Inbox className="w-10 h-10 text-slate-300 stroke-[1.2]" />
          </div>
          <p className="font-semibold text-slate-600 text-sm mb-1">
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
                  <th className="px-5 py-3.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">NAME</th>
                  <th className="px-5 py-3.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider hidden sm:table-cell">SIZE</th>
                  <th className="px-5 py-3.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider hidden md:table-cell">UPLOADED AT</th>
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
                        <div className="w-8.5 h-8.5 rounded-lg flex items-center justify-center shrink-0 bg-blue-50/70 border border-blue-100/30 text-blue-500">
                          <FileText className="w-4.5 h-4.5" />
                        </div>
                        <span className="text-slate-700 font-medium block truncate max-w-[240px] sm:max-w-md">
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
                          className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-400 hover:text-blue-500 transition-colors"
                          title="Download"
                        >
                          <Download className="w-4.5 h-4.5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteDoc(doc.id || doc._id, doc.name)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 hover:text-red-500 transition-colors"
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
  );
}

export default DocumentLibrary;
