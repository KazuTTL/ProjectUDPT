# AI PROJECT CONTEXT — HỆ THỐNG QUẢN LÝ KHO PHÂN TÁN (WMS)

Tài liệu tóm tắt toàn bộ kiến trúc, cấu trúc mã nguồn, hạ tầng Docker và quy ước phát triển của dự án để AI hoặc lập trình viên mới có thể đọc một lần và nắm bắt ngay ngữ cảnh làm việc.

---

## 1. Tổng quan & Trạng thái hiện tại

- **Tên dự án:** Hệ thống Quản lý Kho hàng Phân tán 3 Site (Distributed Warehouse Management System - WMS)
- **Repository:** `https://github.com/KazuTTL/ProjectUDPT` (nhánh chính: `main`)
- **Mục tiêu vận hành hiện tại:** Tập trung vào **hệ thống web phân tán 3-Site chạy hoàn toàn trong Docker** (`docker-compose.distributed.yml`), không sử dụng cụm CI/CD đơn node (`docker-compose.prod.yml`).
- **Tech Stack cốt lõi:**
  - **Backend:** Node.js 20, TypeScript 5.6, Express 4.21, Prisma ORM 5.22, KafkaJS 2.2.4, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Vitest 4.1.
  - **Frontend:** React 18, TypeScript, Vite 5.4, Tailwind CSS, Axios, Lucide React (`lucide-react`).
  - **Database:** PostgreSQL 16 (`postgres:16-alpine`) với WAL Streaming Replication (`Primary` + `Replica` tại mỗi site).
  - **Message Broker & Sync:** Apache Kafka (KRaft mode, `apache/kafka:latest`) + Sync Worker (`distributed/sync-service`) + Kafbat Kafka UI (`ghcr.io/kafbat/kafka-ui:latest`).
  - **Reverse Proxy & Load Balancer:** Nginx (`nginx:alpine` cho 3 Load Balancer, `nginx:1.27-alpine` cho Frontend SPA).

---

## 2. Kiến trúc phân tán & Hạ tầng Docker (`docker-compose.distributed.yml`)

Hệ thống chạy gồm **19 Docker containers** trên bridge network `wms-distributed-net` và 6 named volumes (`vol_central_primary/replica`, `vol_hn_primary/replica`, `vol_hcm_primary/replica`). Tất cả cấu hình `restart: always`.

| Thành phần / Site | Container | Cổng Host -> Container | Vai trò / Ghi chú |
| :--- | :--- | :--- | :--- |
| **Web Frontend (SPA)** | `wms_frontend` | `5173:80`, `3000:80`, `3001:80`, `3002:80` | Build với `VITE_SINGLE_NODE_PROXY=false` và `nginx.distributed.conf`. `:5173` chuyển đổi 3 site tự do; `:3000`/`:3001`/`:3002` khóa cứng từng site. |
| **Site 1: Trụ sở chính (`SITE_CENTRAL`)** | `lb_central`<br>`central_app_1`, `central_app_2`<br>`db_central_primary`, `db_central_replica` | LB: `8000:80`<br>App: `5001:5000`, `5002:5000`<br>DB: `5431:5432`, `6431:5432` | Master Data, điều phối SAGA liên kho, tổng hợp tồn kho & Hóa đơn cuối ngày (`wms_central_db`). |
| **Site 2: Kho Miền Bắc (`SITE_HN`)** | `lb_hn`<br>`hn_app_1`, `hn_app_2`<br>`db_hn_primary`, `db_hn_replica` | LB: `8001:80`<br>App: `5003:5000`, `5004:5000`<br>DB: `5435:5432`, `6432:5432` | Phân mảnh `TON_KHO_HN` (`wms_hn_db`). **Lưu ý:** Host port dùng `5435` thay cho `5432` để tránh đụng PostgreSQL cài trên máy Windows. |
| **Site 3: Kho Miền Nam (`SITE_HCM`)** | `lb_hcm`<br>`hcm_app_1`, `hcm_app_2`<br>`db_hcm_primary`, `db_hcm_replica` | LB: `8002:80`<br>App: `5005:5000`, `5006:5000`<br>DB: `5434:5432`, `6433:5432` | Phân mảnh `TON_KHO_HCM` (`wms_hcm_db`). |
| **Kafka Broker (KRaft)** | `wms_kafka` | `9092:9092` | 4 topics: `wms.inventory.events`, `wms.transfer.events`, `wms.sync.periodic`, `wms.invoice.eod`. |
| **Sync & EOD Worker** | `wms_sync_service` | `5055:5055` | Consumer Kafka, đối soát snapshot định kỳ mỗi 30s, DLQ retry, tự chốt Hóa đơn EOD lúc `00:00` (`Asia/Ho_Chi_Minh`). |
| **Kafka Web UI** | `wms_kafka_ui` | `8080:8080` | Giao diện web quan sát broker & topics Kafka. |

### Các file Docker khác trong repo (không dùng cho luồng chính hiện tại)
- `docker-compose.yml`: Cụm dev đơn lẻ (`wms_postgres_n8` cổng `5433`, `wms_pgadmin_n8` cổng `5051`).
- `docker-compose.prod.yml` & `.env.prod.example`: Cụm single-node phục vụ CI/CD trên VM (đã tắt).
- `.github/workflows/ci-cd.yml`: Pipeline GitHub Actions cũ.

---

## 3. Cấu trúc Source Code

```text
ProjectUDPT/
├── docker-compose.distributed.yml   # File compose chính của hệ thống 3-Site (19 containers)
├── start-distributed.ps1            # Build, bật cụm 3-Site, chạy prisma db push & seed-distributed.ts
├── stop-distributed.ps1             # Dừng cụm docker-compose.distributed.yml
├── AI_PROJECT_CONTEXT.md            # File ngữ cảnh dự án dành cho AI (file này)
├── README.md                        # Tài liệu tổng quan ban đầu
├── HUONG_DAN_HE_THONG_PHAN_TAN.md   # Mô tả luồng SAGA, Outbox, Failover, Kafka
│
├── backend/                         # Backend RESTful API (Node.js + TS + Express + Prisma)
│   ├── Dockerfile                   # Multi-stage build (node:20-alpine builder -> runner), EXPOSE 5000
│   ├── package.json                 # Scripts: dev, build, typecheck, test (vitest), db:push
│   ├── vitest.config.ts
│   ├── prisma/
│   │   ├── schema.prisma            # 22 bảng CSDL quản lý kho, outbox, hóa đơn, nhật ký
│   │   └── seed.ts
│   └── src/
│       ├── app.ts                   # Express setup, CORS, trace middleware, gắn header X-Node-Name/X-Db-Node/X-Db-Role, /api/health
│       ├── server.ts                # Entry point (dist/src/server.js)
│       ├── config/
│       │   └── prisma.ts            # Quản lý kết nối Primary/Replica & cơ chế tự động Failover DB
│       ├── middlewares/
│       │   ├── auth.middleware.ts   # Xác thực JWT & phân quyền RBAC
│       │   ├── error.middleware.ts  # Global error handler
│       │   └── trace.middleware.ts  # Tạo/truyền X-Trace-Id xuyên suốt SAGA & log
│       ├── routes/
│       │   ├── index.ts             # Mount 11 nhóm routes dưới /api
│       │   ├── auth.routes.ts       # /api/auth (login, register, me, users)
│       │   ├── product.routes.ts    # /api/products (hàng hóa, loại hàng, NCC, khách hàng)
│       │   ├── receipt.routes.ts    # /api/receipts (phiếu nhập kho, duyệt/từ chối)
│       │   ├── dispatch.routes.ts   # /api/dispatches (phiếu xuất kho, tạm giữ tồn, duyệt/từ chối)
│       │   ├── transfer.routes.ts   # /api/transfers (chuyển vị trí nội bộ & chuyển kho liên site SAGA)
│       │   ├── inventory.routes.ts  # /api/inventory (dashboard, tồn kho, cảnh báo, điều chỉnh, audit)
│       │   ├── location.routes.ts   # /api/locations (kho, khu vực, vị trí lưu trữ)
│       │   ├── notification.routes.ts # /api/notifications
│       │   ├── system.routes.ts     # /api/system (thông tin cụm/node)
│       │   ├── sync.routes.ts       # /api/sync (nhận đồng bộ từ Kafka worker, snapshot, SAGA endpoints)
│       │   └── invoice.routes.ts    # /api/invoices (hóa đơn & báo cáo EOD)
│       ├── controllers/             # 10 controllers tương ứng các nhóm nghiệp vụ trên
│       ├── services/                # 12 services: auth, dispatch, inventory, invoice, location,
│       │                            # notification, outbox, product, receipt, saga, transfer
│       ├── types/index.ts
│       └── utils/
│           ├── code-generator.util.ts (+ .test.ts) # Sinh mã PN/PX/PC/PKK theo site & múi giờ VN
│           ├── response.util.ts (+ .test.ts)       # Chuẩn hóa JSON response
│           └── sync.util.ts
│
├── frontend/                        # Frontend Web UI (React 18 + Vite + Tailwind + Lucide)
│   ├── Dockerfile                   # Multi-stage: ARG VITE_SINGLE_NODE_PROXY=true, ARG NGINX_CONF=nginx.conf
│   ├── nginx.conf                   # Cấu hình Nginx cho mode single-node (proxy /api/ -> backend:5000)
│   ├── nginx.distributed.conf       # Cấu hình Nginx cho mode phân tán (chỉ serve SPA fallback)
│   ├── package.json                 # Scripts: dev, dev:central (:3000), dev:hn (:3001), dev:hcm (:3002), build, typecheck
│   └── src/
│       ├── main.tsx
│       ├── index.css
│       ├── App.tsx                  # Root layout, auth flow, polling 3.5s đồng bộ đa site, tab routing
│       ├── types/index.ts           # TypeScript interfaces khớp backend
│       ├── api/
│       │   └── client.ts            # Axios instance, SITES config (:8000/:8001/:8002), port/query/localStorage routing
│       └── components/
│           ├── Sidebar.tsx          # Menu trái phong cách S-Link, thu gọn được, bấm logo về dashboard
│           ├── Header.tsx           # Chọn Site (không emoji), badge Node LB & DB, chuông thông báo, user avatar
│           ├── DashboardView.tsx    # Banner chào mừng dịu mắt, 4 KPI cards, phiếu chờ duyệt, giao dịch gần đây
│           ├── ProductsView.tsx     # Quản lý hàng hóa & điều chỉnh tồn nhanh
│           ├── ReceiptsView.tsx     # Phiếu nhập kho & quy trình duyệt
│           ├── DispatchesView.tsx   # Phiếu xuất kho & kiểm tra tồn khả dụng theo ô kệ
│           ├── TransfersView.tsx    # Chuyển vị trí & chuyển kho liên site
│           ├── InventoryView.tsx    # Tra cứu & sơ đồ kho/khu vực/ô kệ theo sức chứa
│           ├── InvoicesView.tsx     # Hóa đơn & chốt sổ cuối ngày EOD (xuất CSV)
│           ├── AlertsView.tsx       # Cảnh báo tồn kho tối thiểu
│           ├── AuditsView.tsx       # Nhật ký thao tác hệ thống
│           ├── UsersView.tsx        # Quản lý nhân sự & khóa/mở tài khoản (ADMIN)
│           ├── NotificationDropdown.tsx
│           └── LoginModal.tsx       # Đăng nhập / đăng ký / chọn nhanh tài khoản mẫu
│
└── distributed/                     # Thành phần điều phối hạ tầng phân tán
    ├── nginx/
    │   ├── site1_central.conf       # Round-Robin LB (:8000) -> central_app_1, central_app_2
    │   ├── site2_hn.conf            # Round-Robin LB (:8001) -> hn_app_1, hn_app_2
    │   └── site3_hcm.conf           # Round-Robin LB (:8002) -> hcm_app_1, hcm_app_2
    ├── scripts/
    │   ├── init-replication.sh      # Cấu hình quyền replication PostgreSQL
    │   └── seed-distributed.ts      # Seeding phân mảnh theo SITE_TARGET=CENTRAL|HN|HCM
    └── sync-service/
        ├── Dockerfile               # Single-stage node:20-alpine, EXPOSE 5055
        └── index.js                 # Kafka producer/consumer, DLQ, reconciliation 30s, EOD scheduler
```

---

## 4. Mô hình dữ liệu Prisma (`backend/prisma/schema.prisma` — 22 Models)

- **Nhân sự & Danh mục dùng chung:** `User`, `NhaCungCap`, `KhachHang`, `LoaiHang`, `HangHoa`
- **Cấu trúc kho & Tồn kho:** `Kho`, `KhuVuc`, `ViTriLuuTru`, `TonKho`
- **Nghiệp vụ kho:** `PhieuNhapKho`, `ChiTietNhapKho`, `PhieuXuatKho`, `ChiTietXuatKho`, `PhieuChuyenKho`, `ChiTietChuyenKho`, `PhieuKiemKe`, `ChiTietKiemKe`
- **Giám sát, Đồng bộ & Hóa đơn:** `CanhBaoTonKho`, `LichSuThaoTac`, `SuKienDongBo` (Transactional Outbox), `HoaDon`, `BaoCaoHoaDonNgay`

---

## 5. Cơ chế kỹ thuật quan trọng cần lưu ý khi sửa code

1. **Định tuyến API trên Frontend (`frontend/src/api/client.ts`):**
   - Trong môi trường phân tán Docker, `frontend` được build với `VITE_SINGLE_NODE_PROXY=false` và `NGINX_CONF=nginx.distributed.conf`.
   - Thứ tự ưu tiên xác định Site:
     1. Port trình duyệt: `3000` -> `SITE_CENTRAL` (`:8000/api`), `3001` -> `SITE_HN` (`:8001/api`), `3002` -> `SITE_HCM` (`:8002/api`).
     2. Query URL: `?site=central|hn|hcm`.
     3. Tài khoản / `localStorage` (`wms_active_site_id`) khi truy cập cổng `5173`.
   - `backend/src/app.ts` bật `cors({ origin: true, credentials: true })` và trả các header `X-Node-Name`, `X-Site-Id`, `X-Db-Node`, `X-Db-Role`, `X-Trace-Id`, `X-Load-Balancer` để `Header.tsx` cập nhật trạng thái Node/DB theo thời gian thực.

2. **Database Failover (`backend/src/config/prisma.ts`):**
   - Mỗi Backend node giữ cả `DATABASE_URL` (Primary) và `DATABASE_REPLICA_URL` (Replica), tự probe và chuyển sang Replica khi Primary mất kết nối (`P1001/ECONNREFUSED`), đồng thời nhận diện trạng thái `PRIMARY`, `READONLY_STANDBY`, `PROMOTED_PRIMARY`, `DISCONNECTED`.

3. **Lưu ý Build Docker trên Windows (`start-distributed.ps1`):**
   - Bắt buộc đặt `$env:COMPOSE_BAKE = "false"` trước lệnh `docker compose ... build` để build qua Docker Desktop daemon, tránh lỗi TLS `x509: certificate signed by unknown authority` của container `buildx_buildkit_default`.
   - `central_app_1` là service build image `wms_backend_node:latest`; 5 app node còn lại dùng lại image này nên cần chạy `docker compose ... build` trước `up -d`.

4. **Quy ước giao diện & code của chủ dự án:**
   - **Không dùng icon emoji** trong source code, UI hay tài liệu Markdown; mọi icon giao diện phải dùng `lucide-react`.
   - Phong cách UI tham chiếu **S-Link**: nền `#F5F6FA`, màu nhấn đỏ PTIT `#D32F2F`, card trắng viền nhẹ `rounded-2xl`, Header một dòng không bị rớt chữ ở cụm user, Sidebar bấm vào logo để quay về tab `dashboard`.
   - Kiểm thử qua terminal / API log (`Invoke-WebRequest`, `docker logs`, `vitest`), không tự ý mở trình duyệt.

---

## 6. Lệnh thao tác nhanh & Tài khoản mặc định

- **Khởi động toàn bộ hệ thống phân tán:**
  ```powershell
  .\start-distributed.ps1
  ```
- **Dừng toàn bộ hệ thống phân tán:**
  ```powershell
  .\stop-distributed.ps1
  ```
- **Rebuild riêng Frontend sau khi sửa UI (`frontend/src`):**
  ```powershell
  $env:COMPOSE_BAKE = "false"
  docker compose -f docker-compose.distributed.yml build frontend
  docker compose -f docker-compose.distributed.yml up -d --no-deps frontend
  ```
- **Điểm truy cập & Tài khoản demo:**
  - Web đa site: `http://localhost:5173` (`admin` / `Admin@123`)
  - Web Site 1 (Central): `http://localhost:3000` (API LB: `http://localhost:8000/api/health`)
  - Web Site 2 (HN): `http://localhost:3001` (`kho_hn` / `Khohn@123`, API LB: `http://localhost:8001/api/health`)
  - Web Site 3 (HCM): `http://localhost:3002` (`kho_hcm` / `Khohcm@123`, API LB: `http://localhost:8002/api/health`)
  - Sync Worker: `http://localhost:5055/sync/status` và `http://localhost:5055/kafka/events`
  - Kafka UI: `http://localhost:8080`
