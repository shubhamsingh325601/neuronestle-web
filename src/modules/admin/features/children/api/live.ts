import { apiClient } from "../../../lib/api-client";
import { childPageSchema, childSchema, type ChildApi } from "./types";

const enc = encodeURIComponent;

export const liveChildApi: ChildApi = {
  list: ({ cursor, limit }, signal) => apiClient.get("children", { query: { cursor, limit }, schema: childPageSchema, signal }),
  get: (id, signal) => apiClient.get(`children/${enc(id)}`, { schema: childSchema, signal }),
};
