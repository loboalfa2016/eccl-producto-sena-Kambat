import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw, X } from 'lucide-react';
import { KanbanBoard } from './components/KanbanBoard';
import { Navbar } from './components/Navbar';
import { TaskModal } from './components/TaskModal';
import { ApiError, boardsApi, columnsApi, tasksApi } from './services/api';
import type {
  Board,
  BoardSummary,
  CreateBoardDto,
  CreateTaskDto,
  TaskCard,
  UpdateTaskDto,
} from './types/kanban';

interface ModalState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  columnId: string;
  task: TaskCard | null;
}

const INITIAL_MODAL_STATE: ModalState = {
  isOpen: false,
  mode: 'create',
  columnId: '',
  task: null,
};

function extractErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.detail || error.title;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado.';
}

export function App() {
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [activeBoard, setActiveBoard] = useState<Board | null>(null);

  const [isLoadingBoards, setIsLoadingBoards] = useState(true);
  const [isLoadingBoardDetail, setIsLoadingBoardDetail] = useState(false);
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>(INITIAL_MODAL_STATE);

  const refreshBoardList = useCallback(async (preferredBoardId?: string | null) => {
    const list = await boardsApi.getAll();
    setBoards(list);

    setSelectedBoardId((currentId) => {
      const candidate = preferredBoardId !== undefined ? preferredBoardId : currentId;
      if (candidate && list.some((b) => b.id === candidate)) {
        return candidate;
      }
      return list[0]?.id ?? null;
    });

    return list;
  }, []);

  const loadBoardDetail = useCallback(async (boardId: string) => {
    setIsLoadingBoardDetail(true);
    try {
      const detail = await boardsApi.getById(boardId);
      setActiveBoard(detail);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsLoadingBoardDetail(false);
    }
  }, []);

  const initialize = useCallback(async () => {
    setIsLoadingBoards(true);
    setErrorMessage(null);
    try {
      const list = await refreshBoardList();
      if (list.length === 0) {
        setActiveBoard(null);
      }
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsLoadingBoards(false);
    }
  }, [refreshBoardList]);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (!selectedBoardId) {
      setActiveBoard(null);
      return;
    }
    void loadBoardDetail(selectedBoardId);
  }, [selectedBoardId, loadBoardDetail]);

  const syncCurrentBoard = useCallback(async () => {
    if (!selectedBoardId) return;
    await Promise.all([loadBoardDetail(selectedBoardId), refreshBoardList(selectedBoardId)]);
  }, [selectedBoardId, loadBoardDetail, refreshBoardList]);

  const handleCreateBoard = async (dto: CreateBoardDto) => {
    try {
      const created = await boardsApi.create(dto);
      setActiveBoard(created);
      await refreshBoardList(created.id);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
      throw error;
    }
  };

  const handleDeleteBoard = async (boardId: string) => {
    try {
      await boardsApi.remove(boardId);
      const remaining = await refreshBoardList(null);
      if (remaining.length === 0) {
        setActiveBoard(null);
      }
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    }
  };

  const handleAddColumn = async (title: string) => {
    if (!selectedBoardId) return;
    try {
      await columnsApi.create(selectedBoardId, { title });
      await syncCurrentBoard();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
      throw error;
    }
  };

  const handleRenameColumn = async (columnId: string, newTitle: string) => {
    try {
      await columnsApi.update(columnId, { title: newTitle });
      await syncCurrentBoard();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
      throw error;
    }
  };

  const handleDeleteColumn = async (columnId: string) => {
    try {
      await columnsApi.remove(columnId);
      await syncCurrentBoard();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    }
  };

  const handleOpenCreateTaskModal = (columnId: string) => {
    setModalState({
      isOpen: true,
      mode: 'create',
      columnId,
      task: null,
    });
  };

  const handleOpenEditTaskModal = (task: TaskCard) => {
    setModalState({
      isOpen: true,
      mode: 'edit',
      columnId: task.columnId,
      task,
    });
  };

  const handleCloseModal = () => {
    setModalState(INITIAL_MODAL_STATE);
  };

  const handleCreateTask = async (dto: CreateTaskDto) => {
    setIsSubmittingModal(true);
    try {
      await tasksApi.create(dto);
      await syncCurrentBoard();
      handleCloseModal();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleUpdateTask = async (taskId: string, dto: UpdateTaskDto) => {
    setIsSubmittingModal(true);
    try {
      await tasksApi.update(taskId, dto);
      await syncCurrentBoard();
      handleCloseModal();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setIsSubmittingModal(true);
    try {
      await tasksApi.remove(taskId);
      await syncCurrentBoard();
      handleCloseModal();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleMoveTask = async (taskId: string, targetColumnId: string) => {
    setMovingTaskId(taskId);
    try {
      await tasksApi.move(taskId, { targetColumnId });
      await syncCurrentBoard();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setMovingTaskId(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F9]">
      <Navbar
        boards={boards}
        selectedBoardId={selectedBoardId}
        isBusy={isLoadingBoards}
        onSelectBoard={setSelectedBoardId}
        onCreateBoard={handleCreateBoard}
        onDeleteBoard={handleDeleteBoard}
      />

      {errorMessage && (
        <div className="mx-auto mt-3 w-full max-w-[1600px] px-4 sm:px-6">
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-lg border border-[#F87168]/40 bg-[#FFEDEB] px-4 py-2.5 text-sm text-[#AE2E24]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void initialize()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white/80 px-2.5 py-1 text-xs font-medium text-[#AE2E24] transition hover:bg-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reintentar
              </button>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                aria-label="Cerrar alerta"
                className="cursor-pointer rounded-md p-1 text-[#AE2E24] hover:bg-white/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoadingBoards || (isLoadingBoardDetail && !activeBoard) ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2.5 p-8 text-[#626F86]">
          <Loader2 className="h-6 w-6 animate-spin text-[#0C66E4]" />
          <p className="text-sm font-medium">Cargando tableros...</p>
        </div>
      ) : activeBoard ? (
        <KanbanBoard
          board={activeBoard}
          movingTaskId={movingTaskId}
          onAddColumn={handleAddColumn}
          onRenameColumn={handleRenameColumn}
          onDeleteColumn={handleDeleteColumn}
          onAddTask={handleOpenCreateTaskModal}
          onMoveTask={handleMoveTask}
          onOpenTaskDetail={handleOpenEditTaskModal}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <h2 className="text-base font-semibold text-[#172B4D]">No hay tableros creados</h2>
          <p className="mt-1 max-w-sm text-sm text-[#626F86]">
            Crea tu primer tablero usando el botón <strong>Nuevo tablero</strong> en la barra superior.
          </p>
        </div>
      )}

      <TaskModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        columns={activeBoard?.columns ?? []}
        initialColumnId={modalState.columnId}
        task={modalState.task}
        isSubmitting={isSubmittingModal}
        onClose={handleCloseModal}
        onCreate={handleCreateTask}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}

export default App;
