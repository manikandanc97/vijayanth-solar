import type { AdminApiContext } from "@/lib/api/auth";
import type { PaginationMeta } from "@/lib/api/response";

/**
 * Planned explicit admin content modules (content and records only;
 * no layout builder, theme editor, or generic table CRUD).
 */
export type AdminContentModule =
  | "settings"
  | "navigation"
  | "pages"
  | "businesses"
  | "projects"
  | "blogs"
  | "faqs"
  | "reviews"
  | "media"
  | "enquiries";

export interface AdminListResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AdminListQuery {
  page: number;
  pageSize: number;
  search?: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
}

export type AdminServiceContext = AdminApiContext;
