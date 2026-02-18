"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useEditorStore } from "@/stores/editor-store";
import { clipKeys } from "@/hooks/use-clips";
import { projectKeys } from "@/hooks/use-projects";
import type { Database } from "@/types/database";

type Project = Database["public"]["Tables"]["projects"]["Row"];
type Clip = Database["public"]["Tables"]["clips"]["Row"];

interface UseRealtimeOptions {
  projectId: string;
  onProjectUpdate?: (project: Project) => void;
  onClipUpdate?: (clip: Clip) => void;
}

export function useProjectRealtime({
  projectId,
  onProjectUpdate,
  onClipUpdate,
}: UseRealtimeOptions) {
  const queryClient = useQueryClient();
  const supabase = createClient();
  const setProject = useEditorStore((s) => s.setProject);
  const updateClipInStore = useEditorStore((s) => s.updateClip);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!projectId) return;

    // Subscribe to project changes
    const channel = supabase
      .channel(`project:${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "projects",
          filter: `id=eq.${projectId}`,
        },
        (payload) => {
          const updated = payload.new as Project;
          setProject(updated);
          queryClient.setQueryData(projectKeys.detail(projectId), updated);
          onProjectUpdate?.(updated);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "clips",
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          const updated = payload.new as Clip;
          updateClipInStore(updated.id, updated);
          // Invalidate clips query to refresh
          queryClient.invalidateQueries({
            queryKey: clipKeys.byProject(projectId),
          });
          onClipUpdate?.(updated);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "clips",
          filter: `project_id=eq.${projectId}`,
        },
        () => {
          queryClient.invalidateQueries({
            queryKey: clipKeys.byProject(projectId),
          });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [projectId, queryClient, supabase, setProject, updateClipInStore, onProjectUpdate, onClipUpdate]);

  return {
    channel: channelRef.current,
  };
}
