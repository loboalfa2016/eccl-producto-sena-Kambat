import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import {
  PRIORITY_LABELS,
  type Board,
  type TaskCard,
  type TaskPriority,
} from '../types/kanban';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  board: Board;
  movingTaskId: string | null;
  onAddColumn: (title: string) => Promise<void>;
  onRenameColumn: (columnId: string, newTitle: string) => Promise<void>;
  onDeleteColumn: (columnId: string) => Promise<void>;
  onAddTask: (columnId: string) => void;
  onMoveTask: (taskId: string, targetColumnId: string) => Promise<void>;
  onOpenTaskDetail: (task: TaskCard) => void;
}

export function KanbanBoard({
  board,
  movingTaskId,
  onAddColumn,
  onRenameColumn,
  onDeleteColumn,
  onAddTask,
  onMoveTask,
  onOpenTaskDetail,
}: KanbanBoardProps) {
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [isCreatingColumn, setIsCreatingColumn] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'All'>('All');

  const totalTasks = board.columns.reduce((sum, col) => sum + col.tasks.length, 0);

  const handleCreateColumnSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newColumnTitle.trim();
    if (!trimmed) return;

    setIsCreatingColumn(true);
    try {
      await onAddColumn(trimmed);
      setNewColumnTitle('');
      setIsAddingColumn(false);
    } finally {
      setIsCreatingColumn(false);
    }
  };

  const handleMoveTaskDirection = async (task: TaskCard, direction: 'left' | 'right') => {
    const currentIndex = board.columns.findIndex((col) => col.id === task.columnId);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
    const targetColumn = board.columns[targetIndex];
    if (!targetColumn) return;

    await onMoveTask(task.id, targetColumn.id);
  };

  return (
    <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-4 sm:px-6">
      {/* Cabecera ligera del tablero */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-lg font-bold tracking-tight text-[#172B4D]">{board.name}</h1>
            <span className="text-xs font-medium text-[#626F86]">
              {board.columns.length} {board.columns.length === 1 ? 'lista' : 'listas'} · {totalTasks}{' '}
              {totalTasks === 1 ? 'tarjeta' : 'tarjetas'}
            </span>
          </div>
          {board.description && (
            <p className="mt-0.5 text-sm text-[#626F86]">{board.description}</p>
          )}
        </div>

        {/* Filtro compacto por prioridad */}
        <div className="inline-flex items-center rounded-lg border border-[#DFE1E6] bg-white p-0.5">
          {(['All', 'High', 'Medium', 'Low'] as const).map((level) => {
            const active = priorityFilter === level;
            const label = level === 'All' ? 'Todas' : PRIORITY_LABELS[level];
            return (
              <button
                key={level}
                type="button"
                onClick={() => setPriorityFilter(level)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-[#E9F2FF] text-[#0C66E4]'
                    : 'text-[#44546F] hover:bg-[#F1F2F4] hover:text-[#172B4D]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Columnas Kanban horizontales */}
      <div className="flex flex-1 items-start gap-3.5 overflow-x-auto pb-4">
        {board.columns.map((column, index) => {
          const filteredColumn =
            priorityFilter === 'All'
              ? column
              : {
                  ...column,
                  tasks: column.tasks.filter((task) => task.priority === priorityFilter),
                };

          return (
            <KanbanColumn
              key={column.id}
              column={filteredColumn}
              columnIndex={index}
              totalColumns={board.columns.length}
              movingTaskId={movingTaskId}
              onAddTask={onAddTask}
              onRenameColumn={onRenameColumn}
              onDeleteColumn={onDeleteColumn}
              onMoveTask={onMoveTask}
              onMoveTaskDirection={handleMoveTaskDirection}
              onOpenTaskDetail={onOpenTaskDetail}
            />
          );
        })}

        {/* Agregar nueva columna */}
        <div className="w-[304px] shrink-0">
          {isAddingColumn ? (
            <form
              onSubmit={handleCreateColumnSubmit}
              className="rounded-xl bg-[#F1F2F4] p-2.5"
            >
              <input
                type="text"
                autoFocus
                maxLength={100}
                disabled={isCreatingColumn}
                value={newColumnTitle}
                onChange={(event) => setNewColumnTitle(event.target.value)}
                placeholder="Nombre de la columna..."
                className="w-full rounded-md border border-[#0C66E4] bg-white px-2.5 py-1.5 text-sm text-[#172B4D] focus:outline-none"
              />
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="submit"
                  disabled={isCreatingColumn || !newColumnTitle.trim()}
                  className="cursor-pointer rounded-md bg-[#0C66E4] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0055CC] disabled:opacity-50"
                >
                  {isCreatingColumn ? 'Agregando...' : 'Agregar columna'}
                </button>
                <button
                  type="button"
                  disabled={isCreatingColumn}
                  onClick={() => {
                    setIsAddingColumn(false);
                    setNewColumnTitle('');
                  }}
                  aria-label="Cancelar"
                  className="cursor-pointer rounded-md p-1.5 text-[#626F86] transition hover:bg-[#DCDFE4] hover:text-[#172B4D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingColumn(true)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#C1C7D0] bg-white/70 px-3.5 py-3 text-sm font-medium text-[#44546F] transition hover:border-[#0C66E4]/50 hover:bg-white hover:text-[#172B4D]"
            >
              <Plus className="h-4 w-4" />
              <span>Agregar otra columna</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
