import type { IPaginationState } from "@app/types/component";
import { useState } from "react";

interface UsePaginationReturn {
  pagination: IPaginationState;
  setPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
  setTotal: (page: number, perPage?: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  firstPage: () => void;
  lastPage: () => void;
}

export const usePagination = (initialState?: {
  page: number;
  perPage?: number;
}): UsePaginationReturn => {
  const [pagination, setPagination] = useState<IPaginationState>({
    page: initialState?.page || 1,
    perPage: initialState?.perPage || 10,
    total: 0,
    totalPages: 0,
  });

  const setPage = (page: number) => {
    setPagination((prev) => ({ ...prev, page: Math.max(1, Math.min(page, prev.totalPages)) }));
  };

  const setPerPage = (perPage: number) => {
    const totalPages = Math.ceil(pagination.total / perPage);
    setPagination((prev) => ({
      ...prev,
      perPage,
      totalPages,
      page: Math.min(prev.page, totalPages || 1),
    }));
  };

  const setTotal = (total: number, perPage: number = pagination.perPage) => {
    const totalPages = Math.ceil(total / perPage);
    setPagination((prev) => ({
      ...prev,
      total,
      totalPages,
      page: perPage !== pagination.perPage ? 1 : Math.min(prev.page, totalPages || 1),
    }));
  };

  const nextPage = () => setPage(pagination.page + 1);
  const prevPage = () => setPage(pagination.page - 1);
  const firstPage = () => setPage(1);
  const lastPage = () => setPage(pagination.totalPages);

  return {
    pagination,
    setPage,
    setPerPage,
    setTotal,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
  };
};
usePagination;
