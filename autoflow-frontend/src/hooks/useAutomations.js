import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "../api/client";

export function useAutomations() {
  return useQuery({
    queryKey: ["automations"],
    queryFn: async () => {
      const { data } = await apiClient.get("/api/automations");
      return data;
    },
  });
}

export function useAutomationLogs(jobId) {
  return useQuery({
    queryKey: ["automation-logs", jobId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/logs/${jobId}`);
      return data;
    },
    enabled: Boolean(jobId),
  });
}

export function useAllLogs() {
  return useQuery({
    queryKey: ["all-logs"],
    queryFn: async () => {
      const { data } = await apiClient.get("/api/logs");
      return data;
    },
  });
}

export function useQueryDataset() {
  return useMutation({
    mutationFn: async ({ jobId, query }) => {
      const { data } = await apiClient.post(`/api/automations/${jobId}/query`, { query });
      return data;
    },
  });
}

export function useAutomation(jobId) {
  return useQuery({
    queryKey: ["automation", jobId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/automations/${jobId}`);
      return data;
    },
    enabled: Boolean(jobId),
  });
}

export function useCreateAutomation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ sentence, file, googleSheetsUrl, recipientEmail }) => {
      const formData = new FormData();
      formData.append("sentence", sentence);
      if (file) {
        formData.append("file", file);
      }
      if (googleSheetsUrl) {
        formData.append("google_sheets_url", googleSheetsUrl);
      }
      if (recipientEmail) {
        formData.append("recipient_email", recipientEmail);
      }
      const { data } = await apiClient.post("/api/automations/create", formData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
  });
}

export function useModifyAutomation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, modificationText }) => {
      const { data } = await apiClient.patch(`/api/automations/${jobId}/modify`, {
        modification_text: modificationText,
      });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      queryClient.invalidateQueries({ queryKey: ["automation-logs", variables.jobId] });
    },
  });
}

export function useRunAutomation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId) => {
      const { data } = await apiClient.post(`/api/automations/${jobId}/run`);
      return data;
    },
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: ["automation-logs", jobId] });
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
  });
}

export function useReplaceAutomationFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, file }) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await apiClient.post(`/api/automations/${jobId}/replace-file`, formData);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      queryClient.invalidateQueries({ queryKey: ["automation", variables.jobId] });
      queryClient.invalidateQueries({ queryKey: ["automation-logs", variables.jobId] });
    },
  });
}

export function useStatusMutation(action) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId) => {
      const url =
        action === "delete"
          ? `/api/automations/${jobId}`
          : `/api/automations/${jobId}/${action}`;
      const method = action === "delete" ? "delete" : "patch";
      const { data } = await apiClient.request({ method, url });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
  });
}

export function useCredentials() {
  return useQuery({
    queryKey: ["credentials"],
    queryFn: async () => {
      const { data } = await apiClient.get("/api/credentials");
      return data;
    },
  });
}

export function useCreateCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post("/api/credentials", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credentials"] });
    },
  });
}

export function useUpdateCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ credentialId, value }) => {
      const { data } = await apiClient.put(`/api/credentials/${credentialId}`, { value });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credentials"] });
    },
  });
}

export function useDeleteCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentialId) => {
      await apiClient.delete(`/api/credentials/${credentialId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credentials"] });
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/users");
      return data;
    },
  });
}

export function useAdminOverview() {
  return useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/overview");
      return data;
    },
  });
}

export function useAdminAutomations() {
  return useQuery({
    queryKey: ["admin", "automations"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/automations");
      return data;
    },
  });
}

export function useAdminLogs() {
  return useQuery({
    queryKey: ["admin", "logs"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/logs");
      return data;
    },
  });
}

export function useAdminUserStatus(action) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId) => {
      const { data } = await apiClient.patch(`/admin/users/${userId}/${action}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "automations"] });
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
  });
}

export function useAdminAutomationAction(action) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId) => {
      const url =
        action === "delete"
          ? `/admin/automations/${jobId}`
          : `/admin/automations/${jobId}/${action}`;
      const method = action === "run" ? "post" : action === "delete" ? "delete" : "patch";
      const { data } = await apiClient.request({ method, url });
      return data;
    },
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "automations"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      queryClient.invalidateQueries({ queryKey: ["automation", jobId] });
      queryClient.invalidateQueries({ queryKey: ["automation-logs", jobId] });
    },
  });
}

export function useHealthCheck() {
  return useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data } = await apiClient.get("/health");
      return data;
    },
    staleTime: 30_000,
  });
}

export function useAdminTemplates() {
  return useQuery({
    queryKey: ["admin", "templates"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/templates");
      return data;
    },
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post("/admin/templates", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "templates"] });
    },
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ templateId, ...payload }) => {
      const { data } = await apiClient.patch(`/admin/templates/${templateId}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "templates"] });
    },
  });
}

export function useAdminAuditLogs() {
  return useQuery({
    queryKey: ["admin", "audit"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/audit");
      return data;
    },
  });
}

export function useAdminRateLimits() {
  return useQuery({
    queryKey: ["admin", "rate-limits"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/rate-limits");
      return data;
    },
  });
}

export function useAdminHealth(subpath = "") {
  return useQuery({
    queryKey: ["admin", "health", subpath],
    queryFn: async () => {
      const { data } = await apiClient.get(`/admin/health${subpath ? `/${subpath}` : ""}`);
      return data;
    },
    staleTime: 30_000,
  });
}

export function useAdminPromoteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId) => {
      const { data } = await apiClient.patch(`/admin/users/${userId}/promote`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}
