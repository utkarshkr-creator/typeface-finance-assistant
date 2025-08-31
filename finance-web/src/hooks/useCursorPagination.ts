import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';

interface CursorPaginationState {
  cursor: string | null;
  direction: 'next' | 'prev';
  cursors: string[]; // Stack to track cursor history
}

interface UseCursorPaginationParams {
  queryKey: string[];
  queryFn: (params: any) => Promise<any>;
  limit?: number;
  filters?: Record<string, any>;
  enabled?: boolean;
}

export const useCursorPagination = ({
  queryKey,
  queryFn,
  limit = 20,
  filters = {},
  enabled = true
}: UseCursorPaginationParams) => {
  const [paginationState, setPaginationState] = useState<CursorPaginationState>({
    cursor: null,
    direction: 'next',
    cursors: []
  });

  const [pageSize, setPageSize] = useState(limit);

  const queryParams = {
    ...filters,
    cursor: paginationState.cursor,
    limit: pageSize,
    direction: paginationState.direction
  };

  const query = useQuery({
    queryKey: [...queryKey, queryParams],
    queryFn: () => queryFn(queryParams),
    keepPreviousData: true,
    enabled
  });

  const goNext = useCallback(() => {
    if (query.data?.pagination?.nextCursor) {
      setPaginationState(prev => ({
        cursor: query.data.pagination.nextCursor,
        direction: 'next',
        cursors: prev.cursor ? [...prev.cursors, prev.cursor] : prev.cursors
      }));
    }
  }, [query.data?.pagination?.nextCursor]);

  const goPrev = useCallback(() => {
    setPaginationState(prev => {
      if (prev.cursors.length > 0) {
        // Pop the last cursor from history
        const newCursors = [...prev.cursors];
        const prevCursor = newCursors.pop();
        return {
          cursor: prevCursor || null,
          direction: 'next',
          cursors: newCursors
        };
      } else {
        // Go to the beginning
        return {
          cursor: null,
          direction: 'next',
          cursors: []
        };
      }
    });
  }, []);

  const reset = useCallback(() => {
    setPaginationState({
      cursor: null,
      direction: 'next',
      cursors: []
    });
  }, []);

  const changePageSize = useCallback((newSize: number) => {
    setPageSize(newSize);
    reset(); // Reset pagination when page size changes
  }, [reset]);

  const pagination = query.data?.pagination || {
    hasNextPage: false,
    hasPrevPage: false,
    nextCursor: null,
    prevCursor: null,
    limit: pageSize
  };

  // Override hasPrevPage to check our cursor history
  const hasPrevPage = paginationState.cursors.length > 0 || paginationState.cursor !== null;

  return {
    data: query.data?.items || [],
    pagination: {
      ...pagination,
      hasPrevPage
    },
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    goNext,
    goPrev,
    reset,
    changePageSize,
    pageSize,
    refetch: query.refetch,
    // Expose current state for debugging
    currentCursor: paginationState.cursor,
    cursorHistory: paginationState.cursors
  };
};