import { useState, useCallback, useMemo } from 'react';
import { Wrench } from 'lucide-react';
import { useToolStore } from '@/store/toolStore';
import type { Tool } from '@/types/tool';
import SearchBar from '@/components/SearchBar';
import StatsBar from '@/components/StatsBar';
import KanbanColumn from '@/components/KanbanColumn';
import BorrowModal from '@/components/BorrowModal';

export default function Home() {
  const tools = useToolStore((state) => state.tools);
  const searchQuery = useToolStore((state) => state.searchQuery);
  const getFilteredTools = useToolStore((state) => state.getFilteredTools);
  const borrowTool = useToolStore((state) => state.borrowTool);
  const returnTool = useToolStore((state) => state.returnTool);

  const [borrowModalOpen, setBorrowModalOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);

  const availableTools = useMemo(() => getFilteredTools('available'), [tools, searchQuery, getFilteredTools]);
  const borrowedTools = useMemo(() => getFilteredTools('borrowed'), [tools, searchQuery, getFilteredTools]);

  const handleBorrow = useCallback((tool: Tool) => {
    setSelectedTool(tool);
    setBorrowModalOpen(true);
  }, []);

  const handleReturn = useCallback((tool: Tool) => {
    if (window.confirm(`确认归还「${tool.name}」吗？`)) {
      returnTool(tool.id);
    }
  }, [returnTool]);

  const handleDropAvailable = useCallback(
    (toolId: string) => {
      const tool = borrowedTools.find((t) => t.id === toolId);
      if (tool) {
        handleReturn(tool);
      }
    },
    [borrowedTools, handleReturn]
  );

  const handleDropBorrowed = useCallback(
    (toolId: string) => {
      const tool = availableTools.find((t) => t.id === toolId);
      if (tool) {
        handleBorrow(tool);
      }
    },
    [availableTools, handleBorrow]
  );

  const handleConfirmBorrow = useCallback(
    (toolId: string, borrower: string, dueDate: string) => {
      borrowTool(toolId, borrower, dueDate);
    },
    [borrowTool]
  );

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-r from-wood-600 via-wood-700 to-wood-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-32 -translate-y-32" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-48 translate-y-48" />
        </div>

        <div className="relative container mx-auto px-4 md:px-6 py-6 md:py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Wrench className="w-7 h-7 md:w-8 md:h-8 text-white" strokeWidth={2} />
              </div>
              <div>
                <h1 className="font-display font-bold text-white text-2xl md:text-3xl tracking-tight">
                  社区工具图书馆
                </h1>
                <p className="text-wood-200 text-sm md:text-base">
                  借还记录看板 · 让共享更简单
                </p>
              </div>
            </div>

            <div className="md:w-96">
              <SearchBar />
            </div>
          </div>

          <StatsBar />
        </div>
      </header>

      <main className="container mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 h-[calc(100vh-320px)] min-h-[500px]">
          <KanbanColumn
            title="在库工具"
            status="available"
            tools={availableTools}
            onDrop={handleDropAvailable}
            onBorrow={handleBorrow}
            onReturn={handleReturn}
          />
          <KanbanColumn
            title="借出中"
            status="borrowed"
            tools={borrowedTools}
            onDrop={handleDropBorrowed}
            onBorrow={handleBorrow}
            onReturn={handleReturn}
          />
        </div>
      </main>

      <BorrowModal
        tool={selectedTool}
        isOpen={borrowModalOpen}
        onClose={() => setBorrowModalOpen(false)}
        onConfirm={handleConfirmBorrow}
      />
    </div>
  );
}
