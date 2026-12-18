import type { DragEvent } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { PRIORITY_LABELS, type TaskCard, type TaskPriority } from '../types/kanban';

interface TaskCardItemProps {
  task: TaskCard;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  isMoving: boolean;
  onMoveLeft: (task: TaskCard) => void;
  onMoveRight: (task: TaskCard) => void;
  onOpenDetail: (task: TaskCard) => void;
}

const PRIORITY_STYLES: Record<TaskPriority, { badge: string; dot: string }> = {
  Low: {
    badge: 'bg-[#DCFFF1] text-[#216E4E]',
    dot: 'bg-[#22A06B]',
  },
  Medium: {
    badge: 'bg-[#FFF7D6] text-[#7F5F01]',
    dot: 'bg-[#CF9F02]',
  },
  High: {
    badge: 'bg-[#FFEDEB] text-[#AE2E24]',
    dot: 'bg-[#E2483D]',
  },
};

function formatDueDate(isoDate: string): { label: string; isOverdue: boolean } {
  const date = new Date(isoDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dateOnly = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const isOverdue = dateOnly < today;

  const label = new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);

  return { label, isOverdue };
}

export function TaskCardItem({
  task,
  canMoveLeft,
  canMoveRight,
  isMoving,
  onMoveLeft,
  onMoveRight,
  onOpenDetail,
}: TaskCardItemProps) {
  const dueInfo = task.dueDate ? formatDueDate(task.dueDate) : null;
  const priorityStyle = PRIORITY_STYLES[task.priority];

  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData('text/plain', task.id);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <article
      draggable
      onDragStart={handleDragStart}
      className="kanban-card-shadow group rounded-lg bg-white p-3 transition active:cursor-grabbing"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-semibold ${priorityStyle.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
          {PRIORITY_LABELS[task.priority]}
        </span>

        {dueInfo && (
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
              dueInfo.isOverdue
                ? 'bg-[#FFEDEB] text-[#AE2E24]'
                : 'text-[#626F86]'
            }`}
            title={dueInfo.isOverdue ? 'Fecha límite vencida' : 'Fecha límite'}
          >
            <Calendar className="h-3 w-3" />
            {dueInfo.label}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => onOpenDetail(task)}
        className="w-full cursor-pointer text-left focus:outline-none"
      >
        <h4 className="text-[13.5px] font-medium leading-snug text-[#172B4D] group-hover:text-[#0C66E4]">
          {task.title}
        </h4>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#626F86]">
            {task.description}
          </p>
        )}
      </button>

      <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F2F4] pt-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canMoveLeft || isMoving}
            onClick={() => onMoveLeft(task)}
            title="Mover a la columna izquierda"
            aria-label="Mover tarjeta a la columna izquierda"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F] transition hover:border-[#0C66E4]/40 hover:bg-[#E9F2FF] hover:text-[#0C66E4] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canMoveRight || isMoving}
            onClick={() => onMoveRight(task)}
            title="Mover a la columna derecha"
            aria-label="Mover tarjeta a la columna derecha"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F] transition hover:border-[#0C66E4]/40 hover:bg-[#E9F2FF] hover:text-[#0C66E4] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(task)}
          className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[#626F86] transition hover:bg-[#F1F2F4] hover:text-[#172B4D]"
        >
          <Pencil className="h-3 w-3" />
          <span>Editar</span>
        </button>
      </div>
    </article>
  );
}
