export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskCard {
  id: string;
  columnId: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface ColumnList {
  id: string;
  boardId: string;
  title: string;
  position: number;
  createdAt: string;
  tasks: TaskCard[];
}

export interface BoardSummary {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  columnCount: number;
  taskCount: number;
}

export interface Board {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  columns: ColumnList[];
}

export interface CreateBoardDto {
  name: string;
  description?: string | null;
  createDefaultColumns?: boolean;
}

export interface UpdateBoardDto {
  name: string;
  description?: string | null;
}

export interface CreateColumnDto {
  title: string;
}

export interface UpdateColumnDto {
  title: string;
  position?: number | null;
}

export interface CreateTaskDto {
  columnId: string;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
}

export interface UpdateTaskDto {
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
  columnId?: string | null;
}

export interface MoveTaskDto {
  targetColumnId: string;
  targetPosition?: number | null;
}

export interface ApiErrorResponse {
  status: number;
  title: string;
  detail: string;
  traceId?: string;
  timestamp?: string;
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  Low: 'Baja',
  Medium: 'Media',
  High: 'Alta',
};
