import { useState, type FormEvent } from 'react';
import { ExternalLink, LayoutGrid, Plus, Trash2, X } from 'lucide-react';
import { SWAGGER_URL } from '../services/api';
import type { BoardSummary, CreateBoardDto } from '../types/kanban';

interface NavbarProps {
  boards: BoardSummary[];
  selectedBoardId: string | null;
  isBusy: boolean;
  onSelectBoard: (boardId: string) => void;
  onCreateBoard: (dto: CreateBoardDto) => Promise<void>;
  onDeleteBoard: (boardId: string) => Promise<void>;
}

export function Navbar({
  boards,
  selectedBoardId,
  isBusy,
  onSelectBoard,
  onCreateBoard,
  onDeleteBoard,
}: NavbarProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [createDefaultColumns, setCreateDefaultColumns] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedBoard = boards.find((board) => board.id === selectedBoardId) ?? null;

  const handleOpenModal = () => {
    setName('');
    setDescription('');
    setCreateDefaultColumns(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setIsSubmitting(true);
    try {
      await onCreateBoard({
        name: trimmedName,
        description: description.trim() ? description.trim() : null,
        createDefaultColumns,
      });
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSelectedBoard = async () => {
    if (!selectedBoard) return;

    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar el tablero "${selectedBoard.name}" junto con todas sus columnas y tarjetas?`,
    );
    if (confirmed) {
      await onDeleteBoard(selectedBoard.id);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#DFE1E6] bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Izquierda: marca + selector de tablero */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 pr-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0C66E4] text-white">
                <LayoutGrid className="h-4 w-4" />
              </div>
              <span className="text-[15px] font-bold tracking-tight text-[#172B4D]">
                Kanban
              </span>
            </div>

            <div className="h-5 w-px bg-[#DFE1E6] hidden sm:block" />

            <div className="flex items-center gap-2">
              <label htmlFor="board-selector" className="sr-only">
                Seleccionar tablero
              </label>
              <select
                id="board-selector"
                value={selectedBoardId ?? ''}
                disabled={boards.length === 0 || isBusy}
                onChange={(event) => onSelectBoard(event.target.value)}
                className="h-8 min-w-52 rounded-md border border-[#DFE1E6] bg-[#F7F8F9] px-2.5 text-sm font-medium text-[#172B4D] transition hover:bg-[#EBECF0] focus:border-[#0C66E4] focus:bg-white focus:outline-none disabled:opacity-50"
              >
                {boards.length === 0 ? (
                  <option value="">Sin tableros</option>
                ) : (
                  boards.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name} ({board.taskCount})
                    </option>
                  ))
                )}
              </select>

              <button
                type="button"
                onClick={handleOpenModal}
                disabled={isBusy}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#0C66E4] px-3 text-sm font-medium text-white transition hover:bg-[#0055CC] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>Nuevo tablero</span>
              </button>
            </div>
          </div>

          {/* Derecha: eliminar tablero y Swagger */}
          <div className="flex items-center gap-2">
            {selectedBoard && (
              <button
                type="button"
                onClick={handleDeleteSelectedBoard}
                disabled={isBusy}
                title="Eliminar tablero actual"
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[#44546F] transition hover:bg-[#FFEDEB] hover:text-[#AE2E24] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Eliminar</span>
              </button>
            )}

            <a
              href={SWAGGER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFE1E6] bg-white px-2.5 text-xs font-medium text-[#44546F] transition hover:bg-[#F1F2F4] hover:text-[#172B4D]"
              title="Abrir documentación Swagger de la API"
            >
              <span>API Docs</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Modal para crear un nuevo tablero */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E42]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-board-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              setIsModalOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#DFE1E6] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#DFE1E6] px-5 py-3.5">
              <h2 id="new-board-modal-title" className="text-base font-semibold text-[#172B4D]">
                Crear nuevo tablero
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                aria-label="Cerrar modal"
                className="cursor-pointer rounded-md p-1 text-[#626F86] transition hover:bg-[#F1F2F4] hover:text-[#172B4D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
              <div>
                <label htmlFor="board-name" className="mb-1 block text-xs font-semibold text-[#44546F]">
                  Nombre del tablero <span className="text-[#AE2E24]">*</span>
                </label>
                <input
                  id="board-name"
                  type="text"
                  required
                  autoFocus
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Desarrollo Sprint 1"
                  className="w-full rounded-md border border-[#8590A2]/60 px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="board-desc" className="mb-1 block text-xs font-semibold text-[#44546F]">
                  Descripción
                </label>
                <textarea
                  id="board-desc"
                  rows={3}
                  maxLength={500}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Objetivo o contexto del tablero (opcional)"
                  className="w-full resize-none rounded-md border border-[#8590A2]/60 px-3 py-2 text-sm text-[#172B4D] transition focus:border-[#0C66E4] focus:ring-2 focus:ring-[#0C66E4]/20 focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#DFE1E6] bg-[#F7F8F9] px-3 py-2.5 text-sm text-[#44546F]">
                <input
                  type="checkbox"
                  checked={createDefaultColumns}
                  onChange={(event) => setCreateDefaultColumns(event.target.checked)}
                  className="h-4 w-4 rounded border-[#8590A2] accent-[#0C66E4]"
                />
                <span>Crear columnas iniciales (Por hacer, En progreso, Hecho)</span>
              </label>

              <div className="flex justify-end gap-2 border-t border-[#DFE1E6] pt-3.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsModalOpen(false)}
                  className="cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium text-[#44546F] transition hover:bg-[#F1F2F4]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !name.trim()}
                  className="cursor-pointer rounded-md bg-[#0C66E4] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[#0055CC] disabled:opacity-50"
                >
                  {isSubmitting ? 'Creando...' : 'Crear tablero'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
