import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Warehouse,
  Bell,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Users,
  FileSpreadsheet
} from 'lucide-react';
import { Role } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userRole?: Role;
  alertCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  userRole,
  alertCount,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const primaryItems = [
    { id: 'dashboard', label: 'Trang chủ tổng quan', icon: LayoutDashboard },
    { id: 'products', label: 'Quản lý Hàng hóa', icon: Package },
    { id: 'receipts', label: 'Phiếu Nhập kho', icon: ArrowDownLeft },
    { id: 'dispatches', label: 'Phiếu Xuất kho', icon: ArrowUpRight },
    { id: 'invoices', label: 'Hóa đơn & Tổng hợp', icon: FileSpreadsheet },
    { id: 'transfers', label: 'Phiếu Chuyển Vị Trí', icon: ArrowLeftRight },
    { id: 'inventory', label: 'Tra cứu & Sơ đồ Vị trí', icon: Warehouse },
  ];

  const secondaryItems = [
    { id: 'alerts', label: 'Cảnh báo Tồn kho', icon: Bell, badge: alertCount },
    { id: 'audits', label: 'Nhật ký Thao tác', icon: ClipboardList, roles: ['ADMIN', 'QUAN_LY_KHO'] as Role[] },
    { id: 'users', label: 'Quản lý Nhân sự', icon: Users, roles: ['ADMIN'] as Role[] },
  ];

  const visibleSecondary = secondaryItems.filter(
    (item) => !item.roles || (userRole && item.roles.includes(userRole))
  );

  const renderItem = (item: { id: string; label: string; icon: any; badge?: number }) => {
    const Icon = item.icon;
    const isActive = currentTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => setCurrentTab(item.id)}
        title={isCollapsed ? item.label : undefined}
        className={`w-full flex items-center ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
        } py-2.5 rounded-xl text-[13px] transition-all cursor-pointer ${
          isActive
            ? 'bg-rose-50/90 text-[#D32F2F] font-semibold'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
        }`}
      >
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 min-w-0'}`}>
          <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#D32F2F]' : 'text-slate-500'}`} />
          {!isCollapsed && <span className="truncate">{item.label}</span>}
        </div>
        {!isCollapsed && item.badge && item.badge > 0 ? (
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#D32F2F] text-white shrink-0">
            {item.badge}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <aside
      className={`${
        isCollapsed ? 'w-[76px]' : 'w-64'
      } bg-white text-slate-700 flex flex-col shrink-0 min-h-screen border-r border-slate-200/80 relative transition-all duration-200`}
    >
      {/* Brand Logo & Name (S-Link clean style, click to return home) */}
      <button
        type="button"
        onClick={() => setCurrentTab('dashboard')}
        title="Về Trang chủ tổng quan"
        className={`w-full h-16 flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-5 gap-3'} border-b border-slate-100 hover:bg-slate-50/70 transition-colors cursor-pointer text-left`}
      >
        <div className="w-9 h-9 rounded-xl bg-[#D32F2F] flex items-center justify-center text-white font-bold shadow-xs shrink-0">
          <Warehouse className="w-5 h-5 text-white" />
        </div>
        {!isCollapsed && (
          <div className="min-w-0">
            <h1 className="font-bold text-slate-900 text-sm tracking-tight leading-tight truncate">
              WMS Kho Phân Tán
            </h1>
          </div>
        )}
      </button>

      {/* Nav Menu grouped like S-Link */}
      <nav className="px-3 py-4 flex-1 overflow-y-auto space-y-5">
        <div>
          {!isCollapsed && (
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tổng quan & Vận hành
            </div>
          )}
          <div className="space-y-1">{primaryItems.map(renderItem)}</div>
        </div>

        {visibleSecondary.length > 0 && (
          <div>
            {!isCollapsed && (
              <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Giám sát & Hệ thống
              </div>
            )}
            <div className="space-y-1">{visibleSecondary.map(renderItem)}</div>
          </div>
        )}
      </nav>

      {/* Nút thu gọn thanh bên tinh gọn giống S-Link */}
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={() => setIsCollapsed((prev) => !prev)}
          title={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          className="w-full h-9 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-[#D32F2F] flex items-center justify-center gap-2 text-xs font-medium cursor-pointer transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Thu gọn menu</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
