import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Database } from "@/types/database";

type Project = Database["public"]["Tables"]["projects"]["Row"];

interface ProjectFilters {
  status?: Project["status"] | "all";
  search?: string;
}

interface ProjectStore {
  // State
  selectedProjectId: string | null;
  filters: ProjectFilters;

  // Actions
  setSelectedProject: (id: string | null) => void;
  setFilters: (filters: Partial<ProjectFilters>) => void;
  resetFilters: () => void;
}

const defaultFilters: ProjectFilters = {
  status: "all",
  search: "",
};

export const useProjectStore = create<ProjectStore>()(
  devtools(
    (set) => ({
      // Initial state
      selectedProjectId: null,
      filters: defaultFilters,

      // Actions
      setSelectedProject: (id) => set({ selectedProjectId: id }),

      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters },
        })),

      resetFilters: () => set({ filters: defaultFilters }),
    }),
    { name: "project-store" }
  )
);
