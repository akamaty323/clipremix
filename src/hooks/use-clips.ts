"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Database } from "@/types/database";
import { useEditorStore } from "@/stores/editor-store";

type Clip = Database["public"]["Tables"]["clips"]["Row"];
type ClipUpdate = Partial<
  Pick<Clip, "title" | "hook" | "start_time" | "end_time" | "duration" | "hashtags">
>;

// Query keys
export const clipKeys = {
  all: ["clips"] as const,
  byProject: (projectId: string) => ["clips", "project", projectId] as const,
  detail: (id: string) => ["clips", "detail", id] as const,
};

// Fetch clips for a project
async function fetchClips(projectId: string): Promise<Clip[]> {
  const response = await fetch(`/api/projects/${projectId}/clips`);
  if (!response.ok) {
    throw new Error("Failed to fetch clips");
  }
  const json = await response.json();
  // API returns { success, data } format
  return json.data ?? json;
}

// Update a clip
async function updateClip({
  id,
  updates,
}: {
  id: string;
  updates: ClipUpdate;
}): Promise<Clip> {
  const response = await fetch(`/api/clips/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error("Failed to update clip");
  }
  const json = await response.json();
  return json.data ?? json;
}

// Delete a clip
async function deleteClip(id: string): Promise<void> {
  const response = await fetch(`/api/clips/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete clip");
  }
}

// Export clips
async function exportClips({
  projectId,
  clipIds,
  format,
  includeVideo,
  includeThumbnails,
  includeMetadata,
  includeSubtitles,
}: {
  projectId: string;
  clipIds: string[];
  format: "zip" | "individual";
  includeVideo: boolean;
  includeThumbnails: boolean;
  includeMetadata: boolean;
  includeSubtitles: boolean;
}): Promise<{ downloadUrl: string }> {
  const response = await fetch("/api/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectId,
      clipIds,
      format,
      includeVideo,
      includeThumbnails,
      includeMetadata,
      includeSubtitles,
    }),
  });
  if (!response.ok) {
    throw new Error("Failed to export clips");
  }
  return response.json();
}

// Hooks
export function useClips(projectId: string) {
  const setClips = useEditorStore((s) => s.setClips);

  return useQuery({
    queryKey: clipKeys.byProject(projectId),
    queryFn: async () => {
      const clips = await fetchClips(projectId);
      setClips(clips);
      return clips;
    },
    enabled: !!projectId,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: false,
  });
}

export function useUpdateClip(projectId: string) {
  const queryClient = useQueryClient();
  const updateClipInStore = useEditorStore((s) => s.updateClip);

  return useMutation({
    mutationFn: updateClip,
    onSuccess: (updated) => {
      // Optimistic update in store
      updateClipInStore(updated.id, updated);
      queryClient.invalidateQueries({ queryKey: clipKeys.byProject(projectId) });
    },
  });
}

export function useDeleteClip(projectId: string) {
  const queryClient = useQueryClient();
  const removeClipFromStore = useEditorStore((s) => s.removeClip);

  return useMutation({
    mutationFn: deleteClip,
    onSuccess: (_, id) => {
      removeClipFromStore(id);
      queryClient.invalidateQueries({ queryKey: clipKeys.byProject(projectId) });
    },
  });
}

export function useExportClips() {
  return useMutation({
    mutationFn: exportClips,
    onSuccess: ({ downloadUrl }) => {
      // Trigger download
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "";
      link.click();
    },
  });
}
