import { Search, X } from 'lucide-react';
import { useToolStore } from '@/store/toolStore';

export default function SearchBar() {
  const { searchQuery, setSearchQuery } = useToolStore();

  return (
    <div className="relative">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-wood-400 pointer-events-none"
        strokeWidth={2}
      />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="搜索工具名称、分类或借出人..."
        className="w-full pl-12 pr-12 py-3.5 rounded-xl border-2 border-wood-200 bg-white
          focus:outline-none focus:ring-2 focus:ring-wood-300 focus:border-wood-400
          text-wood-800 placeholder:text-wood-400 transition-all
          hover:border-wood-300 shadow-sm"
      />
      {searchQuery && (
        <button
          onClick={() => setSearchQuery('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg
            text-wood-400 hover:text-wood-600 hover:bg-wood-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
