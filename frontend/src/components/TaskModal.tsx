import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  PRIORITY_LABELS,
  type ColumnList,
  type CreateTaskDto,
  type TaskCard,
  type TaskPriority,
  type UpdateTaskDto,
} from '../types/kanban';

interface TaskModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  columns: ColumnList[];
  initialColumnId: string;
  task: TaskCard | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (dto: CreateTaskDto) => Promise<void>;
  onUpdate: (taskId: string, dto: UpdateTaskDto) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) return '';
  return isoDate.slice(0, 10);
}

export function TaskModal({
  isOpen,
  mode,
  columns,
  initialColumnId,
  task,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [columnId, setColumnId] = useState(initialColumnId);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && task) {
      setTitle(task.title);
      setDescription(task.description ?? '');
      setPriority(task.priority);
      setDueDate(toDateInputValue(task.dueDate));
      setColumnId(task.columnId);
    } else {
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setDueDate('');
      setColumnId(initialColumnId || columns[0]?.id || '');
    }
    setValidationError(null);
  }, [isOpen, mode, task, initialColumnId, columns]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setValidationError('El título de la tarjeta es obligatorio.');
      return;
    }

    if (!columnId) {
      setValidationError('Debes seleccionar una columna válida.');
      return;
    }

    setValidationError(null);
    const normalizedDueDate = dueDate ? `${dueDate}T12:00:00Z` : null;
    const normalizedDescription = description.trim() ? description.trim() : null;

    if (mode === 'create') {
      await onCreate({
        columnId,
        title: trimmedTitle,
        description: normalizedDescription,
        priority,
        dueDate: normalizedDueDate,
      });
    } else if (task) {
      await onUpdate(task.id, {
        title: trimmedTitle,
        description: normalizedDescription,
        priority,
        dueDate: normalizedDueDate,
        columnId,
      });
    }
  };

  const handleDeleteClick = async () => {
    if (!task) return;
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar la tarjeta "${task.title}"?`,
    );
    if (confirmed) {
      await onDelete(task.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E42]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#DFE1E6] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFE1E6] px-5 py-3.5">
          <h2 id="task-modal-title" className="text-base font-semibold text-[#172B4D]">
            {mode === 'create' ? 'Nueva tarjeta' : 'Detalle de tarjeta'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar modal"
            className="cursor-pointer rounded-md p-1 text-[#626F86] transition hover:bg-[#F1F2F4] hover:text-[#172B4D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          {validationError && (
            <div className="rounded-md border border-[#F87168]/40 bg-[#FFEDEB] px-3 py-2 text-sm text-[#AE2E24]">
              {validationError}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="mb-1 block text-xs font-semibold text-[#44546F]">
              Título <span className="text-[#AE2E24]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              maxLength={160}
              required
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ej. Implementar endpoint PATCH /api/tasks/{id}/move"
              className="w-full rounded-md border border-[#8590A2]/60 px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="task-description" className="mb-1 block text-xs font-semibold text-[#44546F]">
              Descripción
            </label>
            <textarea
              id="task-description"
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Agrega detalles, notas o criterios de entrega..."
              className="w-full resize-none rounded-md border border-[#8590A2]/60 px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-priority" className="mb-1 block text-xs font-semibold text-[#44546F]">
                Prioridad
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value as TaskPriority)}
                className="w-full rounded-md border border-[#8590A2]/60 bg-white px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
              >
                {(['Low', 'Medium', 'High'] as const).map((level) => (
                  <option key={level} value={level}>
                    {PRIORITY_LABELS[level]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-due-date" className="mb-1 block text-xs font-semibold text-[#44546F]">
                Fecha límite
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="w-full rounded-md border border-[#8590A2]/60 px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="task-column" className="mb-1 block text-xs font-semibold text-[#44546F]">
              Columna
            </label>
            <select
              id="task-column"
              value={columnId}
              onChange={(event) => setColumnId(event.target.value)}
              className="w-full rounded-md border border-[#8590A2]/60 bg-white px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#DFE1E6] pt-3.5">
            {mode === 'edit' && task ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDeleteClick}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-[#AE2E24] transition hover:bg-[#FFEDEB] disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                <span>Eliminar</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium text-[#44546F] transition hover:bg-[#F1F2F4] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer rounded-md bg-[#0C66E4] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[#0055CC] disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Guardando...'
                  : mode === 'create'
                    ? 'Crear tarjeta'
                    : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
