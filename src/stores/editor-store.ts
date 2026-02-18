"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Database } from "@/types/database";

type Clip = Database["public"]["Tables"]["clips"]["Row"];
type Project = Database["public"]["Tables"]["projects"]["Row"];

export interface TranscriptSegment {
  id: string;
  start: number;
  end: number;
  text: string;
}

interface EditorStore {
  // Project state
  project: Project | null;
  setProject: (project: Project | null) => void;

  // Clips state
  clips: Clip[];
  setClips: (clips: Clip[]) => void;
  updateClip: (id: string, updates: Partial<Clip>) => void;
  removeClip: (id: string) => void;

  // Selected clip for preview
  selectedClipId: string | null;
  setSelectedClip: (id: string | null) => void;

  // Export selection (checked clips)
  exportSelectedIds: Set<string>;
  toggleExportSelected: (id: string) => void;
  setAllExportSelected: (ids: string[]) => void;
  clearExportSelected: () => void;

  // Editing clip in modal
  editingClipId: string | null;
  setEditingClip: (id: string | null) => void;

  // Video player state
  currentTime: number;
  setCurrentTime: (time: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  duration: number;
  setDuration: (duration: number) => void;

  // Transcript
  transcript: TranscriptSegment[];
  setTranscript: (segments: TranscriptSegment[]) => void;
  showTranscript: boolean;
  setShowTranscript: (show: boolean) => void;

  // Export dialog
  isExportDialogOpen: boolean;
  setExportDialogOpen: (open: boolean) => void;
}

export const useEditorStore = create<EditorStore>()(
  devtools(
    (set) => ({
      // Project
      project: null,
      setProject: (project) => set({ project }),

      // Clips
      clips: [],
      setClips: (clips) =>
        set({
          clips,
          exportSelectedIds: new Set(clips.map((c) => c.id)),
        }),
      updateClip: (id, updates) =>
        set((state) => ({
          clips: state.clips.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),
      removeClip: (id) =>
        set((state) => {
          const exportSelectedIds = new Set(state.exportSelectedIds);
          exportSelectedIds.delete(id);
          return {
            clips: state.clips.filter((c) => c.id !== id),
            exportSelectedIds,
            selectedClipId:
              state.selectedClipId === id ? null : state.selectedClipId,
            editingClipId:
              state.editingClipId === id ? null : state.editingClipId,
          };
        }),

      // Selected clip
      selectedClipId: null,
      setSelectedClip: (id) => set({ selectedClipId: id }),

      // Export selection
      exportSelectedIds: new Set(),
      toggleExportSelected: (id) =>
        set((state) => {
          const exportSelectedIds = new Set(state.exportSelectedIds);
          if (exportSelectedIds.has(id)) {
            exportSelectedIds.delete(id);
          } else {
            exportSelectedIds.add(id);
          }
          return { exportSelectedIds };
        }),
      setAllExportSelected: (ids) =>
        set({ exportSelectedIds: new Set(ids) }),
      clearExportSelected: () => set({ exportSelectedIds: new Set() }),

      // Editing clip
      editingClipId: null,
      setEditingClip: (id) => set({ editingClipId: id }),

      // Video player
      currentTime: 0,
      setCurrentTime: (time) => set({ currentTime: time }),
      isPlaying: false,
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      duration: 0,
      setDuration: (duration) => set({ duration }),

      // Transcript
      transcript: [],
      setTranscript: (transcript) => set({ transcript }),
      showTranscript: true,
      setShowTranscript: (show) => set({ showTranscript: show }),

      // Export dialog
      isExportDialogOpen: false,
      setExportDialogOpen: (open) => set({ isExportDialogOpen: open }),
    }),
    { name: "editor-store" }
  )
);
