import React, { useState, useEffect } from 'react';
import { User, NotificationItem } from '../types';
import { UserCheck, LogOut, Bell, Server, Network, RefreshCw, Lock, Database } from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';
import { SITES, getActiveSite, setActiveSite, isSiteLocked, SiteConfig } from '../api/client';

interface HeaderProps {
  user: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  alertCount: number;
  onAlertClick: () => void;
  notifications?: NotificationItem[];
  readNotificationIds?: string[];
  onMarkAllNotificationsRead?: (silent?: boolean) => void;
  onSelectNotification?: (item: NotificationItem) => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onOpenLogin,
  onLogout,
  alertCount,
  onAlertClick,
  notifications = [],
  readNotificationIds = [],
  onMarkAllNotificationsRead,
  onSelectNotification,
}) => {
  const getDefaultDbName = (siteId: string) => {
    if (siteId === 'SITE_HN') return 'db_hn_primary';
    if (siteId === 'SITE_HCM') return 'db_hcm_primary';
    return 'db_central_primary';
  };

  const [showNotifications, setShowNotifications] = useState(false);
  const [activeSite, setActiveSiteState] = useState<SiteConfig>(getActiveSite());
  const [servingNode, setServingNode] = useState<string>('central_app_1');
  const [servingLb, setServingLb] = useState<string>('Nginx LB :8000');
  const [servingDb, setServingDb] = useState<string>(() => getDefaultDbName(getActiveSite().id));
  const [servingDbRole, setServingDbRole] = useState<string>('PRIMARY');
  const [isRotating, setIsRotating] = useState<boolean>(false);

  const lockInfo = isSiteLocked(user);
  const unreadNotifCount = notifications.filter((n) => !readNotificationIds.includes(n.id)).length;

  const getCompactLockLabel = (reason?: string) => {
    if (!reason) return 'Khóa Site';
    const portMatch = reason.match(/Cổng\s+\d+/i);
    if (portMatch) return portMatch[0];
    if (reason.includes('HN')) return 'Kho HN';
    if (reason.includes('HCM')) return 'Kho HCM';
    return reason;
  };

  useEffect(() => {
    const handleNodeInfo = (event: any) => {
      if (event.detail) {
        if (event.detail.nodeName) setServingNode(event.detail.nodeName);
        if (event.detail.lbName) setServingLb(event.detail.lbName);
        if (event.detail.dbNode) setServingDb(event.detail.dbNode);
        if (event.detail.dbRole) setServingDbRole(event.detail.dbRole);
        setIsRotating(true);
        setTimeout(() => setIsRotating(false), 500);
      }
    };

    const handleSiteChange = (e: any) => {
      const siteId = e.detail;
      const found = SITES.find((s) => s.id === siteId);
      if (found) {
        setActiveSiteState(found);
        setServingLb(`Nginx LB :${found.lbPort}`);
        setServingDb(getDefaultDbName(found.id));
        setServingDbRole('PRIMARY');
      }
    };

    window.addEventListener('wms:node-info', handleNodeInfo);
    window.addEventListener('wms:site-changed', handleSiteChange);
    return () => {
      window.removeEventListener('wms:node-info', handleNodeInfo);
      window.removeEventListener('wms:site-changed', handleSiteChange);
    };
  }, []);

  const handleSiteSelect = (siteId: string) => {
    setActiveSite(siteId);
    sessionStorage.setItem('wms_site_switch_reload', '1');
    window.location.reload();
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="bg-rose-50 text-[#D32F2F] border border-rose-200/80 text-[11px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">
            Quản trị viên
          </span>
        );
      case 'QUAN_LY_KHO':
        return (
          <span className="bg-amber-50 text-amber-700 border border-amber-200/80 text-[11px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">
            Quản lý kho
          </span>
        );
      default:
        return (
          <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[11px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">
            Nhân viên
          </span>
        );
    }
  };

  const getUserInitial = (name?: string) => {
    const parts = (name || 'U').trim().split(/\s+/);
    const last = parts[parts.length - 1] || 'U';
    return last.charAt(0).toUpperCase();
  };

  return (
    <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-5 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-20">
      {/* Cụm chọn Site phân tán & Hiển thị Node phục vụ */}
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
        {/* Phân định theo Cổng / Tài khoản */}
        <div className="flex items-center gap-2 bg-slate-50/90 border border-slate-200 rounded-xl px-2.5 py-1.5 min-w-0 max-w-[340px] overflow-hidden transition-colors hover:border-slate-300">
          <Network className="w-4 h-4 text-[#D32F2F] shrink-0" />
          <span className="text-xs font-medium text-slate-500 hidden sm:inline whitespace-nowrap shrink-0">Chi nhánh:</span>

          {lockInfo.locked ? (
            /* Khi bị khóa theo cổng hoặc theo tài khoản nhân viên kho */
            <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
              <span
                className="text-xs font-semibold text-slate-800 truncate min-w-0"
                title={activeSite.shortName}
              >
                {activeSite.shortName}
              </span>
              <span
                className="inline-flex items-center gap-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-md font-mono font-semibold whitespace-nowrap shrink-0"
                title={`Khóa cứng theo ${lockInfo.reason}`}
              >
                <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                {getCompactLockLabel(lockInfo.reason)}
              </span>
            </div>
          ) : (
            /* Khi là Admin hoặc chưa khóa: Cho phép tự do chuyển Site (không dùng emoji) */
            <select
              value={activeSite.id}
              onChange={(e) => handleSiteSelect(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer pr-1 truncate min-w-0 flex-1"
              aria-label="Chọn chi nhánh làm việc"
            >
              {SITES.slice(0, 3).map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name} (LB: {site.lbPort})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Badge hiển thị Node đang phục vụ (Minh chứng cân bằng tải Load Balancer) */}
        <div
          className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-50/80 text-emerald-800 border border-emerald-200/80 whitespace-nowrap shrink-0"
          title={`Load Balancer: ${servingLb} | Mỗi request được phân phối luân phiên giữa 2 Node App`}
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <Server className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-slate-600">Node:</span>
          <strong className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded-md border border-emerald-200 text-emerald-900">
            {servingNode}
          </strong>
          <span className="text-slate-300">|</span>
          <span className="text-emerald-700 font-mono text-[11px]">LB :{activeSite.lbPort}</span>
          <RefreshCw className={`w-3 h-3 text-emerald-600 shrink-0 ${isRotating ? 'animate-spin' : ''}`} />
        </div>

        {/* Badge hiển thị Database Node đang phục vụ (Minh chứng Failover Primary -> Replica) */}
        <div
          className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
            servingDbRole === 'PROMOTED_PRIMARY'
              ? 'bg-amber-50 text-amber-900 border-amber-300'
              : servingDbRole === 'READONLY_STANDBY' || servingDbRole === 'DISCONNECTED'
                ? 'bg-rose-50 text-rose-900 border-rose-300'
                : 'bg-sky-50/80 text-sky-900 border-sky-200/80'
          }`}
          title="Node CSDL đang phục vụ: tự chuyển sang Replica khi Primary sập và được promote"
        >
          <Database
            className={`w-3.5 h-3.5 shrink-0 ${
              servingDbRole === 'PROMOTED_PRIMARY'
                ? 'text-amber-600'
                : servingDbRole === 'READONLY_STANDBY' || servingDbRole === 'DISCONNECTED'
                  ? 'text-rose-600'
                  : 'text-sky-600'
            }`}
          />
          <span className="text-slate-600">DB:</span>
          <strong className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded-md border border-current/15">
            {servingDbRole === 'DISCONNECTED' ? 'Mất kết nối' : servingDb}
          </strong>
          {servingDbRole === 'PROMOTED_PRIMARY' && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-500 text-white">
              FAILOVER
            </span>
          )}
          {servingDbRole === 'READONLY_STANDBY' && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-600 text-white">
              READ-ONLY
            </span>
          )}
        </div>
      </div>

      {/* Right controls (S-Link inspired clean header bar) */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Notification button with dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              const willOpen = !showNotifications;
              setShowNotifications(willOpen);
              if (willOpen && unreadNotifCount > 0 && onMarkAllNotificationsRead) {
                onMarkAllNotificationsRead(true);
              }
            }}
            className="relative w-9 h-9 flex items-center justify-center text-slate-600 hover:text-[#D32F2F] bg-slate-50 hover:bg-rose-50 border border-slate-200/80 rounded-xl transition-colors cursor-pointer"
            title="Xem thông báo duyệt phiếu & yêu cầu"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#D32F2F] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
              </span>
            )}
          </button>

          <NotificationDropdown
            isOpen={showNotifications}
            onClose={() => setShowNotifications(false)}
            notifications={notifications}
            readIds={readNotificationIds}
            onMarkAllAsRead={onMarkAllNotificationsRead || (() => {})}
            onSelectNotification={(item) => {
              if (onSelectNotification) onSelectNotification(item);
            }}
            alertCount={alertCount}
            onViewAlerts={onAlertClick}
          />
        </div>

        {/* User Account / Role switcher (S-Link clean circular avatar + single-line name) */}
        {user ? (
          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200 shrink-0">
            <div
              className="w-9 h-9 rounded-full bg-slate-200/90 text-slate-700 font-bold text-sm flex items-center justify-center shrink-0 ring-2 ring-white shadow-2xs"
              title={`${user.hoTen} (@${user.username})`}
            >
              {getUserInitial(user.hoTen)}
            </div>
            <div className="hidden sm:block leading-tight whitespace-nowrap">
              <div className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <span>{user.hoTen}</span>
                {getRoleBadge(user.role)}
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                @{user.username} • {user.maNV}
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-[#D32F2F] hover:bg-rose-50 rounded-xl transition-colors cursor-pointer shrink-0"
              title="Đăng xuất khỏi hệ thống"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-2 px-4 py-2 bg-[#D32F2F] hover:bg-[#B71C1C] text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4" />
            <span>Đăng nhập hệ thống</span>
          </button>
        )}
      </div>
    </header>
  );
};
