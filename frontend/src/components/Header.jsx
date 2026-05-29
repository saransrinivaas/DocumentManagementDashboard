import React from 'react';
import { ArrowLeft, FileUp, Bell, Clock } from 'lucide-react';

function Header({
  shakeBell,
  unreadNotifCount,
  showNotifDropdown,
  setShowNotifDropdown,
  notifications,
  clearNotifs,
  markNotifsAsRead,
  dropdownRef
}) {
  return (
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
  );
}

export default Header;
