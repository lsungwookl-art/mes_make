// ─── 공통 응답 ───────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ─── 인증 ────────────────────────────────────────────────────
export type UserRole = 'ADMIN' | 'LINE_WORKER';

export interface LoginRequest { username: string; password: string; }
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  username: string;
  fullName: string;
  role: UserRole;
  lineNumber: number | null;
}
export interface MeResponse {
  id: number;
  username: string;
  fullName: string;
  role: UserRole;
  lineNumber: number | null;
}

// ─── 라인 ────────────────────────────────────────────────────
export interface Line {
  id: number;
  lineNumber: number;
  lineName: string;
}

// ─── 발주 ────────────────────────────────────────────────────
export type OrderStatus = 'TODO' | 'DONE';

export interface OrderSummary {
  id: number;
  lineId: number;
  lineNumber: number;
  company: string;
  model: string;
  partNo: string;
  quantity: number;
  dueDate: string;
  stdDoc: string | null;
  status: OrderStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface OrderCreateRequest {
  lineId: number;
  company: string;
  model: string;
  partNo: string;
  quantity: number;
  dueDate: string;
  stdDoc?: string;
}

// ─── 불량 ────────────────────────────────────────────────────
export type DefectType =
  | '치수불량' | '외관불량' | '크랙' | '버(Burr)' | '미가공' | '재질불량';

export const DEFECT_TYPES: DefectType[] = [
  '치수불량', '외관불량', '크랙', '버(Burr)', '미가공', '재질불량',
];

export interface DefectCreateRequest {
  orderId: number;
  defectType: DefectType;
  defectQty: number;
}

export interface DefectSummaryItem {
  lineNumber: number;
  lineName: string;
  defectType: string;
  totalQty: number;
}

export interface DefectWeeklyItem {
  weekLabel: string;   // "4/7 ~ 4/13"
  lineNumber: number;
  lineName: string;
  totalQty: number;
}

export interface DefectMonthlyItem {
  monthLabel: string;  // "2024-04"
  lineNumber: number;
  lineName: string;
  totalQty: number;
}

export interface DefectTypeItem {
  defectType: string;
  totalQty: number;
  monthLabel?: string;
}

// ─── 작업표준서 ──────────────────────────────────────────────
export interface StandardExistsResponse {
  partNo: string;
  exists: boolean;
  url: string | null;
}
