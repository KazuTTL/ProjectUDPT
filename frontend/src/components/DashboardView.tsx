import React from 'react';
import { DashboardStats, Role } from '../types';
import {
  Package,
  Warehouse,
  Coins,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ClipboardList,
  CheckSquare,
  ArrowLeftRight,
  Layers,
  ShieldAlert
} from 'lucide-react';

interface DashboardViewProps {
  stats: DashboardStats | null;
  onNavigate: (tab: string) => void;
  userRole?: Role;
  userName?: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  onNavigate,
  userRole,
  userName,
}) => {
  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mr-3"></div>
        Đang tải dữ liệu thống kê tổng quan...
      </div>
    );
  }

  const { overview, alerts, recentTransactions } = stats;

  // ==========================================
  // GIAO DIỆN DÀNH CHO ADMIN & QUẢN LÝ KHO (QUẢN LÝ VĨ MÔ & PHÊ DUYỆT)
  // ==========================================
  return (
    <div className="space-y-5">
      {/* Top Welcome Banner & Quick Actions (S-Link soft blush-rose style) */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#FFF1F2] via-[#FFE4E6]/90 to-[#FECDD3]/60 border border-rose-200/80 p-6 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-rose-200/80 text-[#D32F2F] text-[11px] font-semibold mb-2">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Bảng Điều Khiển Quản Lý & Điều Hành</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#B71C1C]">
            {userName ? `Xin chào, ${userName}` : 'Hệ Thống Quản Lý Kho Hàng Phân Tán'}
          </h2>
          <p className="text-xs sm:text-sm text-rose-900/75 mt-1 font-medium">
            Theo dõi tồn kho thời gian thực, luân chuyển hàng hóa và điều phối đồng bộ 3 chi nhánh
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('receipts')}
            className="flex items-center gap-2 bg-[#D32F2F] hover:bg-[#B71C1C] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Lập Phiếu Nhập</span>
          </button>
          <button
            onClick={() => onNavigate('dispatches')}
            className="flex items-center gap-2 bg-white hover:bg-rose-50 border border-rose-200 text-[#D32F2F] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-2xs cursor-pointer whitespace-nowrap"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Lập Phiếu Xuất</span>
          </button>
        </div>
      </div>

      {/* 4 Core KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tổng Mặt Hàng</div>
            <div className="text-2xl font-bold text-slate-900 mt-1.5">{overview.totalProducts}</div>
            <div className="text-xs text-slate-500 mt-1">Đang kinh doanh</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-[#D32F2F] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tổng Tồn Kho</div>
            <div className="text-2xl font-bold text-slate-900 mt-1.5">{overview.totalStockQty.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">Sản phẩm thực tế</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Warehouse className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3: Quản lý vốn hàng tồn */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Giá Trị Tồn Kho</div>
            <div className="text-xl font-bold text-slate-900 mt-1.5">
              {(overview.totalStockValue / 1_000_000).toFixed(1)} tr VND
            </div>
            <div className="text-xs text-slate-500 mt-1">Theo giá vốn nhập kho</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div
          onClick={() => onNavigate('alerts')}
          className={`p-5 rounded-2xl border shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between cursor-pointer transition-all ${overview.alertCount > 0
            ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
            : 'bg-white border-slate-200/80 hover:border-slate-300'
            }`}
        >
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Cảnh Báo Tồn Kho</div>
            <div className={`text-2xl font-bold mt-1.5 ${overview.alertCount > 0 ? 'text-[#D32F2F]' : 'text-slate-900'}`}>
              {overview.alertCount}
            </div>
            <div className={`text-xs font-medium mt-1 ${overview.alertCount > 0 ? 'text-[#D32F2F]' : 'text-emerald-600'}`}>
              {overview.alertCount > 0 ? 'Cần nhập hàng gấp' : 'Mức tồn an toàn'}
            </div>
          </div>
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${overview.alertCount > 0 ? 'bg-rose-100 text-[#D32F2F]' : 'bg-emerald-50 text-emerald-600'
            }`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Pending Approvals Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 bg-rose-50 text-[#D32F2F] border border-rose-100 rounded-xl flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-800">Phiếu Nhập Chờ Duyệt</h4>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {overview.pendingReceipts} phiếu cần quản lý kho duyệt để tự động cộng tồn
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('receipts')}
            className="text-xs bg-slate-50 hover:bg-rose-50 text-[#D32F2F] font-semibold px-3 py-1.5 rounded-xl border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Xem phiếu &rarr;
          </button>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-800">Phiếu Xuất Chờ Duyệt</h4>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {overview.pendingDispatches} phiếu đang tạm giữ tồn, chờ duyệt trừ kho
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('dispatches')}
            className="text-xs bg-slate-50 hover:bg-amber-50 text-amber-700 font-semibold px-3 py-1.5 rounded-xl border border-slate-200 hover:border-amber-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Xem phiếu &rarr;
          </button>
        </div>
      </div>

      {/* Active Alerts Banner if any */}
      {alerts.length > 0 && (
        <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2 text-[#B71C1C] font-bold text-sm">
              <ShieldAlert className="w-4 h-4 text-[#D32F2F]" />
              <span>Cảnh Báo Tồn Kho Cần Xử Lý ({alerts.length})</span>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs text-[#D32F2F] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 2).map((a) => (
              <div key={a.id} className="bg-white p-3 rounded-xl border border-rose-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">{a.hangHoa?.tenHH}</span>
                  <span className="text-slate-400 mx-1.5">|</span>
                  <span className="text-[#D32F2F] font-medium">Tồn hiện tại: {a.mucTonHienTai} (Tối thiểu: {a.mucTonToiThieu})</span>
                </div>
                <span className="text-slate-500">{a.kho?.tenKho}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions Split: Receipts & Dispatches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Receipts */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <ArrowDownLeft className="w-4 h-4 text-[#D32F2F]" />
              <span>Phiếu Nhập Gần Đây</span>
            </div>
            <button
              onClick={() => onNavigate('receipts')}
              className="text-xs text-[#D32F2F] hover:underline font-semibold cursor-pointer"
            >
              Xem tất cả
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {recentTransactions.receipts.length === 0 ? (
              <div className="p-6 text-center text-slate-400">Chưa có giao dịch nhập nào</div>
            ) : (
              recentTransactions.receipts.map((r) => (
                <div key={r.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-800">{r.maPN}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{r.nhaCungCap?.tenNCC}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-800">
                      {Number(r.tongTien).toLocaleString('vi-VN')} đ
                    </div>
                    <div className="mt-0.5">
                      {r.trangThai === 'APPROVED' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <CheckCircle2 className="w-3 h-3" /> Đã ghi sổ
                        </span>
                      ) : r.trangThai === 'REJECTED' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                          <XCircle className="w-3 h-3" /> Từ chối
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                          <Clock className="w-3 h-3" /> Chờ duyệt
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Dispatches */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <ArrowUpRight className="w-4 h-4 text-[#D32F2F]" />
              <span>Phiếu Xuất Gần Đây</span>
            </div>
            <button
              onClick={() => onNavigate('dispatches')}
              className="text-xs text-[#D32F2F] hover:underline font-semibold cursor-pointer"
            >
              Xem tất cả
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {recentTransactions.dispatches.length === 0 ? (
              <div className="p-6 text-center text-slate-400">Chưa có giao dịch xuất nào</div>
            ) : (
              recentTransactions.dispatches.map((d) => (
                <div key={d.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-800">{d.maPX}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{d.khachHang?.tenKH}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-800">
                      {Number(d.tongTien).toLocaleString('vi-VN')} đ
                    </div>
                    <div className="mt-0.5">
                      {d.trangThai === 'APPROVED' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <CheckCircle2 className="w-3 h-3" /> Đã trừ kho
                        </span>
                      ) : d.trangThai === 'REJECTED' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                          <XCircle className="w-3 h-3" /> Từ chối
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                          <Clock className="w-3 h-3" /> Chờ duyệt
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
