import { useState, useEffect } from 'react';
import { X, User, Calendar, ArrowRight } from 'lucide-react';
import type { Tool } from '@/types/tool';
import { getTodayISO, getDefaultDueDate, formatDate } from '@/utils/date';

interface BorrowModalProps {
  tool: Tool | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (toolId: string, borrower: string, dueDate: string) => void;
}

export default function BorrowModal({ tool, isOpen, onClose, onConfirm }: BorrowModalProps) {
  const [borrower, setBorrower] = useState('');
  const [dueDate, setDueDate] = useState(getDefaultDueDate());
  const [errors, setErrors] = useState<{ borrower?: string; dueDate?: string }>({});

  useEffect(() => {
    if (isOpen) {
      setBorrower('');
      setDueDate(getDefaultDueDate());
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen || !tool) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { borrower?: string; dueDate?: string } = {};

    if (!borrower.trim()) {
      newErrors.borrower = '请输入借出人姓名';
    }

    if (!dueDate) {
      newErrors.dueDate = '请选择到期日期';
    } else if (new Date(dueDate) < new Date(getTodayISO())) {
      newErrors.dueDate = '到期日期不能早于今天';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onConfirm(tool.id, borrower.trim(), dueDate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-wood-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl animate-slide-up overflow-hidden">
        <div className="bg-gradient-to-r from-wood-500 to-wood-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{tool.icon}</span>
              <div>
                <h2 className="text-lg font-display font-bold text-white">借出登记</h2>
                <p className="text-wood-100 text-sm">{tool.name} · {tool.category}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-wood-50 rounded-xl p-4 border border-wood-100">
            <div className="flex items-center gap-2 text-sm text-wood-600">
              <Calendar className="w-4 h-4" />
              <span>借出日期：</span>
              <span className="font-medium text-wood-800">{formatDate(getTodayISO())}</span>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-wood-700 mb-2">
              <User className="w-4 h-4" />
              借出人姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={borrower}
              onChange={(e) => {
                setBorrower(e.target.value);
                if (errors.borrower) setErrors({ ...errors, borrower: undefined });
              }}
              placeholder="请输入借出人姓名"
              className={`w-full px-4 py-3 rounded-xl border-2 bg-wood-50/50 transition-all
                focus:outline-none focus:ring-2 focus:ring-wood-300 focus:border-wood-400
                ${errors.borrower
                  ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
                  : 'border-wood-200 hover:border-wood-300'
                }`}
            />
            {errors.borrower && (
              <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1 animate-shake">
                <span>{errors.borrower}</span>
              </p>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-wood-700 mb-2">
              <Calendar className="w-4 h-4" />
              到期日期 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={dueDate}
              min={getTodayISO()}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (errors.dueDate) setErrors({ ...errors, dueDate: undefined });
              }}
              className={`w-full px-4 py-3 rounded-xl border-2 bg-wood-50/50 transition-all
                focus:outline-none focus:ring-2 focus:ring-wood-300 focus:border-wood-400
                ${errors.dueDate
                  ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
                  : 'border-wood-200 hover:border-wood-300'
                }`}
            />
            {errors.dueDate && (
              <p className="mt-1.5 text-sm text-red-500 animate-shake">
                {errors.dueDate}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-wood-200 text-wood-700 font-medium
                hover:bg-wood-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-wood-500 to-wood-600 text-white font-medium
                hover:from-wood-600 hover:to-wood-700 transition-all shadow-lg shadow-wood-500/25
                flex items-center justify-center gap-2"
            >
              <span>确认借出</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
