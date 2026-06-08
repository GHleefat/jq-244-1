import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Tool, ToolStatus } from '@/types/tool';
import { getDueStatus, getTodayISO } from '@/utils/date';

const initialTools: Tool[] = [
  { id: '1', name: '电钻', icon: '🔧', category: '电动工具', status: 'available' },
  { id: '2', name: '割草机', icon: '🌿', category: '园艺工具', status: 'available' },
  { id: '3', name: '梯子', icon: '🪜', category: '登高设备', status: 'borrowed', borrower: '张三', borrowDate: '2026-06-01', dueDate: '2026-06-10' },
  { id: '4', name: '扳手套装', icon: '🔩', category: '手动工具', status: 'available' },
  { id: '5', name: '手推车', icon: '🛒', category: '运输设备', status: 'borrowed', borrower: '李四', borrowDate: '2026-06-05', dueDate: '2026-06-15' },
  { id: '6', name: '电锯', icon: '🪚', category: '电动工具', status: 'available' },
  { id: '7', name: '高压水枪', icon: '💧', category: '清洁设备', status: 'available' },
  { id: '8', name: '锤子', icon: '🔨', category: '手动工具', status: 'borrowed', borrower: '王五', borrowDate: '2026-06-07', dueDate: '2026-06-09' },
];

interface ToolStore {
  tools: Tool[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  borrowTool: (id: string, borrower: string, dueDate: string) => void;
  returnTool: (id: string) => void;
  moveTool: (id: string, targetStatus: ToolStatus, borrower?: string, dueDate?: string) => void;
  getFilteredTools: (status: ToolStatus) => Tool[];
  getStats: () => { available: number; borrowed: number; dueSoon: number; overdue: number };
}

export const useToolStore = create<ToolStore>()(
  persist(
    (set, get) => ({
      tools: initialTools,
      searchQuery: '',

      setSearchQuery: (query) => set({ searchQuery: query }),

      borrowTool: (id, borrower, dueDate) =>
        set((state) => ({
          tools: state.tools.map((tool) =>
            tool.id === id
              ? {
                  ...tool,
                  status: 'borrowed' as ToolStatus,
                  borrower,
                  borrowDate: getTodayISO(),
                  dueDate,
                }
              : tool
          ),
        })),

      returnTool: (id) =>
        set((state) => ({
          tools: state.tools.map((tool) =>
            tool.id === id
              ? {
                  ...tool,
                  status: 'available' as ToolStatus,
                  borrower: undefined,
                  borrowDate: undefined,
                  dueDate: undefined,
                }
              : tool
          ),
        })),

      moveTool: (id, targetStatus, borrower, dueDate) => {
        if (targetStatus === 'available') {
          get().returnTool(id);
        } else if (targetStatus === 'borrowed' && borrower && dueDate) {
          get().borrowTool(id, borrower, dueDate);
        }
      },

      getFilteredTools: (status) => {
        const { tools, searchQuery } = get();
        const query = searchQuery.trim().toLowerCase();
        return tools.filter((tool) => {
          const matchesStatus = tool.status === status;
          const matchesSearch =
            query === '' ||
            tool.name.toLowerCase().includes(query) ||
            tool.category.toLowerCase().includes(query) ||
            (tool.borrower && tool.borrower.toLowerCase().includes(query));
          return matchesStatus && matchesSearch;
        });
      },

      getStats: () => {
        const { tools } = get();
        let available = 0;
        let borrowed = 0;
        let dueSoon = 0;
        let overdue = 0;

        tools.forEach((tool) => {
          if (tool.status === 'available') {
            available++;
          } else {
            borrowed++;
            const dueStatus = getDueStatus(tool.dueDate);
            if (dueStatus === 'due-soon') dueSoon++;
            if (dueStatus === 'overdue') overdue++;
          }
        });

        return { available, borrowed, dueSoon, overdue };
      },
    }),
    {
      name: 'tool-library-storage',
    }
  )
);
