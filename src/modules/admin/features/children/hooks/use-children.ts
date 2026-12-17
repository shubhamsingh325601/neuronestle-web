"use client";

import { useQuery } from "@tanstack/react-query";
import { DEFAULT_PAGE_SIZE, useCursorList } from "../../../lib/pagination";
import { childKeys } from "../../../lib/query-keys";
import { liveChildApi } from "../api/live";

export function useChildrenQuery() {
  return useCursorList({
    queryKey: childKeys.list(),
    fetchPage: (cursor, signal) => liveChildApi.list({ cursor, limit: DEFAULT_PAGE_SIZE }, signal),
  });
}

export function useChildQuery(id: string) {
  return useQuery({ queryKey: childKeys.detail(id), queryFn: ({ signal }) => liveChildApi.get(id, signal) });
}
