import type {
  ApiErrorResponse,
  Board,
  BoardSummary,
  ColumnList,
  CreateBoardDto,
  CreateColumnDto,
  CreateTaskDto,
  MoveTaskDto,
  TaskCard,
  UpdateBoardDto,
  UpdateColumnDto,
  UpdateTaskDto,
} from '../types/kanban';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/+$/, '');

export const SWAGGER_URL = API_BASE_URL.replace(/\/api$/, '') + '/swagger';

export class ApiError extends Error {
  public readonly status: number;
  public readonly title: string;
  public readonly detail: string;
  public readonly traceId?: string;

  constructor(status: number, title: string, detail: string, traceId?: string) {
    super(detail || title);
    this.name = 'ApiError';
    this.status = status;
    this.title = title;
    this.detail = detail;
    this.traceId = traceId;
  }
}

async function request<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      0,
      'Error de conexión',
      'No fue posible comunicarse con el servidor API. Verifica que el backend esté en ejecución.',
    );
  }

  if (!response.ok) {
    let errorData: Partial<ApiErrorResponse> | null = null;
    try {
      errorData = (await response.json()) as Partial<ApiErrorResponse>;
    } catch {
      // El cuerpo de error no era JSON válido
    }

    throw new ApiError(
      response.status,
      errorData?.title ?? `Error HTTP ${response.status}`,
      errorData?.detail ?? 'Ocurrió un error al procesar la solicitud.',
      errorData?.traceId,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const boardsApi = {
  getAll: (): Promise<BoardSummary[]> => request<BoardSummary[]>('/boards'),

  getById: (id: string): Promise<Board> => request<Board>(`/boards/${id}`),

  create: (dto: CreateBoardDto): Promise<Board> =>
    request<Board>('/boards', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  update: (id: string, dto: UpdateBoardDto): Promise<Board> =>
    request<Board>(`/boards/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),

  remove: (id: string): Promise<void> =>
    request<void>(`/boards/${id}`, {
      method: 'DELETE',
    }),
};

export const columnsApi = {
  create: (boardId: string, dto: CreateColumnDto): Promise<ColumnList> =>
    request<ColumnList>(`/boards/${boardId}/columns`, {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  update: (id: string, dto: UpdateColumnDto): Promise<ColumnList> =>
    request<ColumnList>(`/columns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),

  remove: (id: string): Promise<void> =>
    request<void>(`/columns/${id}`, {
      method: 'DELETE',
    }),
};

export const tasksApi = {
  create: (dto: CreateTaskDto): Promise<TaskCard> =>
    request<TaskCard>('/tasks', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  update: (id: string, dto: UpdateTaskDto): Promise<TaskCard> =>
    request<TaskCard>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),

  move: (id: string, dto: MoveTaskDto): Promise<TaskCard> =>
    request<TaskCard>(`/tasks/${id}/move`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    }),

  remove: (id: string): Promise<void> =>
    request<void>(`/tasks/${id}`, {
      method: 'DELETE',
    }),
};
