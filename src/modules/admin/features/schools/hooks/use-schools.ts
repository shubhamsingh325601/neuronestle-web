"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { schoolKeys } from "../../../lib/query-keys";
import { getSchoolApi } from "../api";
import type { CreateSchoolInput, InviteSchoolMemberInput } from "../api/types";

export function useSchoolsQuery() {
  return useQuery({
    queryKey: schoolKeys.list(),
    queryFn: async ({ signal }) => (await getSchoolApi()).list(signal),
  });
}

export function useCreateSchool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateSchoolInput) => (await getSchoolApi()).create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schoolKeys.list() }),
  });
}

export function useSchoolMembersQuery(schoolId: string) {
  return useQuery({
    queryKey: schoolKeys.members(schoolId),
    queryFn: async ({ signal }) => (await getSchoolApi()).listMembers(schoolId, signal),
  });
}

export function useInviteSchoolMember(schoolId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: InviteSchoolMemberInput) => (await getSchoolApi()).inviteMember(schoolId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schoolKeys.members(schoolId) }),
  });
}
