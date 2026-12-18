import { useState, type DragEvent, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ColumnList, TaskCard } from '../types/kanban';
import { TaskCardItem } from './TaskCardItem';

interface KanbanColumnProps {
  column: ColumnList;
  columnIndex: number;
  totalColumns: number;
  movingTaskId: string | null;
  onAddTask: (columnId: string) => void;
  onRenameColumn: (columnId: string, newTitle: string) => Promise<void>;
  onDeleteColumn: (columnId: string) => Promise<void>;
  onMoveTask: (taskId: string, targetColumnId: string) => Promise<void>;
  onMoveTaskDirection: (task: TaskCard, direction: 'left' | 'right') => Promise<void>;
  onOpenTaskDetail: (task: TaskCard) => void;
}

export function KanbanColumn({
  column,
  columnIndex,
  totalColumns,
  movingTaskId,
  onAddTask,
  onRenameColumn,
  onDeleteColumn,
  onMoveTask,
  onMoveTaskDirection,
  onOpenTaskDetail,
}: KanbanColumnProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [isSavingTitle, setIsSavingTitle] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const canMoveLeft = columnIndex > 0;
  const canMoveRight = columnIndex < totalColumns - 1;

  const handleStartRename = () => {
    setDraftTitle(column.title);
    setIsEditingTitle(true);
  };

  const handleRenameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) return;

    if (trimmed === column.title) {
      setIsEditingTitle(false);
      return;
    }

    setIsSavingTitle(true);
    try {
      await onRenameColumn(column.id, trimmed);
      setIsEditingTitle(false);
    } finally {
      setIsSavingTitle(false);
    }
  };

  const handleDelete = async () => {
    const taskCount = column.tasks.length;
    const message =
      taskCount > 0
        ? `¿Seguro que deseas eliminar la columna "${column.title}" y sus ${taskCount} tarjeta(s)?`
        : `¿Seguro que deseas eliminar la columna "${column.title}"?`;

    if (window.confirm(message)) {
      await onDeleteColumn(column.id);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (!isDragOver) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const taskId = event.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const alreadyInColumn = column.tasks.some((task) => task.id === taskId);
    if (!alreadyInColumn) {
      await onMoveTask(taskId, column.id);
    }
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group/col flex max-h-[calc(100vh-11rem)] w-[304px] shrink-0 flex-col rounded-xl transition-colors ${
        isDragOver
          ? 'bg-[#E9F2FF] ring-2 ring-[#0C66E4]/40'
          : 'bg-[#F1F2F4]'
      }`}
    >
      {/* Cabecera de la columna */}
      <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
        {isEditingTitle ? (
          <form onSubmit={handleRenameSubmit} className="flex w-full items-center gap-1">
            <input
              type="text"
              value={draftTitle}
              maxLength={100}
              autoFocus
              disabled={isSavingTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              className="w-full rounded-md border border-[#0C66E4] bg-white px-2 py-1 text-sm font-semibold text-[#172B4D] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSavingTitle || !draftTitle.trim()}
              title="Guardar nombre"
              className="cursor-pointer rounded-md bg-[#0C66E4] p-1.5 text-white transition hover:bg-[#0055CC] disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={isSavingTitle}
              onClick={() => setIsEditingTitle(false)}
              title="Cancelar"
              className="cursor-pointer rounded-md p-1.5 text-[#626F86] transition hover:bg-[#DCDFE4]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2 pl-1">
              <h3 className="truncate text-[13.5px] font-semibold text-[#172B4D]">
                {column.title}
              </h3>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-black/[0.06] px-1.5 text-xs font-semibold text-[#44546F]">
                {column.tasks.length}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 opacity-80 transition group-hover/col:opacity-100">
              <button
                type="button"
                onClick={handleStartRename}
                title="Renombrar columna"
                aria-label={`Renombrar columna ${column.title}`}
                className="cursor-pointer rounded-md p-1.5 text-[#626F86] transition hover:bg-[#DCDFE4] hover:text-[#172B4D]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                title="Eliminar columna"
                aria-label={`Eliminar columna ${column.title}`}
                className="cursor-pointer rounded-md p-1.5 text-[#626F86] transition hover:bg-[#FFEDEB] hover:text-[#AE2E24]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Lista de tarjetas */}
      <div className="flex-1 space-y-2 overflow-y-auto px-2.5 pb-2">
        {column.tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#C1C7D0] px-3 py-5 text-center text-xs text-[#626F86]">
            Arrastra una tarjeta aquí o crea una nueva
          </div>
        ) : (
          column.tasks.map((task) => (
            <TaskCardItem
              key={task.id}
              task={task}
              canMoveLeft={canMoveLeft}
              canMoveRight={canMoveRight}
              isMoving={movingTaskId === task.id}
              onMoveLeft={(t) => void onMoveTaskDirection(t, 'left')}
              onMoveRight={(t) => void onMoveTaskDirection(t, 'right')}
              onOpenDetail={onOpenTaskDetail}
            />
          ))
        )}
      </div>

      {/* Pie de columna */}
      <div className="p-2">
        <button
          type="button"
          onClick={() => onAddTask(column.id)}
          className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#44546F] transition hover:bg-[#DCDFE4] hover:text-[#172B4D]"
        >
          <Plus className="h-4 w-4" />
          <span>Agregar tarjeta</span>
        </button>
      </div>
    </section>
  );
}
