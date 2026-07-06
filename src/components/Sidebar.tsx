import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  FileText, 
  BookOpen, 
  Users, 
  Shirt, 
  BarChart3, 
  LogOut, 
  Store,
  Download,
  Database
} from 'lucide-react';
import { ViewMode } from '../types';
import { STORE_DETAILS } from '../constants';
import { StorageService } from '../services/storage';

interface SidebarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  onLogout,
  isOpenMobile,
  onCloseMobile
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'billing', label: 'GST Billing', icon: Receipt },
    { id: 'invoices', label: 'Invoice History', icon: FileText },
    { id: 'parties', label: 'Parties Directory', icon: BookOpen },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'products', label: 'Products & HSN', icon: Shirt },
    { id: 'reports', label: 'Tax & Sales Reports', icon: BarChart3 },
  ];

  const handleNavClick = (view: ViewMode) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Content */}
      <aside
        className={`fixed md:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-40 transition-transform duration-300 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-gradient-to-r from-amber-50/50 to-transparent">
          <div className="w-10 h-10 rounded-lg bg-[#8B4513] text-white flex items-center justify-center font-bold shadow-sm">
            <Store className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-[#8B4513] text-sm truncate">
              {STORE_DETAILS.NAME}
            </h1>
            <p className="text-[11px] text-gray-500 truncate">
              GSTIN: {STORE_DETAILS.GSTIN}
            </p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id as ViewMode)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#8B4513] text-white shadow-md shadow-[#8B4513]/20 font-semibold'
                    : 'text-gray-600 hover:bg-[#fef2e6] hover:text-[#8B4513]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Data Protection Section */}
        <div className="px-3 pb-3">
          <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
              <Database className="w-3.5 h-3.5 text-[#8B4513]" />
              <span>Data Protection</span>
            </div>
            <p className="text-[10px] text-gray-600 mb-2 leading-tight">
              Store backup prevents accidental data loss.
            </p>
            <button
              onClick={() => {
                StorageService.triggerDownloadBackup();
              }}
              className="w-full py-1.5 px-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON Backup</span>
            </button>
          </div>
        </div>

        {/* User Profile / Footer */}
        <div className="p-3 border-t border-gray-200 bg-gray-50/50 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#8B4513] text-white flex items-center justify-center font-bold text-sm shadow-xs">
            S
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">Sridhar</p>
            <p className="text-[11px] text-gray-500">Administrator</p>
          </div>
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to logout?")) {
                onLogout();
              }
            }}
            title="Logout"
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
};
