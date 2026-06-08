export type ToolStatus = 'available' | 'borrowed';

export interface Tool {
  id: string;
  name: string;
  icon: string;
  category: string;
  status: ToolStatus;
  borrower?: string;
  borrowDate?: string;
  dueDate?: string;
  description?: string;
}

export type DueStatus = 'normal' | 'due-soon' | 'overdue';
