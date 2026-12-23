import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {axiosClient} from '../../core/api/axiosClient';
import {Endpoints} from '../../core/api/apiConfig';
import {rethrowApiError} from '../../core/api/apiError';
import type {Paginated} from '../../shared/types';
import type {
  AdminExamPaperListItem,
  AdminExamPaperDetail,
  CreateExamPaperInput,
  UpdateExamPaperInput,
  CreateQuestionInput,
  UpdateQuestionInput,
  DuplicatePaperInput,
  ReorderItem,
  QuestionPaperQuestion,
  ExamPaperStatus,
  ExamPaperExamType,
} from '../../shared/types/exam';

export interface AdminExamPapersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  classId?: string;
  subjectId?: string;
  academicSessionId?: string;
  examType?: ExamPaperExamType;
  status?: ExamPaperStatus;
}

const QK = {
  list: (p?: AdminExamPapersParams) => ['adminExamPapers', p] as const,
  detail: (id: string) => ['adminExamPaperDetail', id] as const,
};

const api = {
  list: async (params?: AdminExamPapersParams): Promise<Paginated<AdminExamPaperListItem>> => {
    try {
      const {data} = await axiosClient.get<{data: Paginated<AdminExamPaperListItem>}>(
        Endpoints.admin.examPapers,
        {params},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to load exam papers.');
    }
  },

  detail: async (paperId: string): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.get<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPaper_byId(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to load exam paper.');
    }
  },

  create: async (input: CreateExamPaperInput): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.post<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPapers,
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to create exam paper.');
    }
  },

  update: async (paperId: string, input: UpdateExamPaperInput): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPaper_byId(paperId),
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to update exam paper.');
    }
  },

  remove: async (paperId: string): Promise<void> => {
    try {
      await axiosClient.delete(Endpoints.admin.examPaper_byId(paperId));
    } catch (e) {
      throw rethrowApiError(e, 'Failed to delete exam paper.');
    }
  },

  publish: async (paperId: string): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPaper_publish(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to publish exam paper.');
    }
  },

  unpublish: async (paperId: string): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPaper_unpublish(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to unpublish exam paper.');
    }
  },

  archive: async (paperId: string): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPaper_archive(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to archive exam paper.');
    }
  },

  duplicate: async (paperId: string, input?: DuplicatePaperInput): Promise<AdminExamPaperDetail> => {
    try {
      const {data} = await axiosClient.post<{data: AdminExamPaperDetail}>(
        Endpoints.admin.examPaper_duplicate(paperId),
        input ?? {},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to duplicate exam paper.');
    }
  },

  downloadPdf: async (paperId: string): Promise<{uri: string; mimeType: string}> => {
    try {
      const {data, headers} = await axiosClient.get(
        Endpoints.admin.examPaper_pdf(paperId),
        {responseType: 'blob'},
      );
      return {uri: URL.createObjectURL(data), mimeType: String(headers['content-type'] ?? 'application/pdf')};
    } catch (e) {
      throw rethrowApiError(e, 'Failed to download PDF.');
    }
  },

  addQuestion: async (paperId: string, input: CreateQuestionInput): Promise<QuestionPaperQuestion> => {
    try {
      const {data} = await axiosClient.post<{data: QuestionPaperQuestion}>(
        Endpoints.admin.examPaper_questions(paperId),
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to add question.');
    }
  },

  addQuestionsBulk: async (
    paperId: string,
    questions: CreateQuestionInput[],
  ): Promise<{items: QuestionPaperQuestion[]}> => {
    try {
      const {data} = await axiosClient.post<{data: {items: QuestionPaperQuestion[]}}>(
        Endpoints.admin.examPaper_questionsBulk(paperId),
        {questions},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to add questions.');
    }
  },

  updateQuestion: async (
    paperId: string,
    questionId: string,
    input: UpdateQuestionInput,
  ): Promise<QuestionPaperQuestion> => {
    try {
      const {data} = await axiosClient.patch<{data: QuestionPaperQuestion}>(
        Endpoints.admin.examPaper_question_byId(paperId, questionId),
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to update question.');
    }
  },

  removeQuestion: async (paperId: string, questionId: string): Promise<void> => {
    try {
      await axiosClient.delete(Endpoints.admin.examPaper_question_byId(paperId, questionId));
    } catch (e) {
      throw rethrowApiError(e, 'Failed to delete question.');
    }
  },

  reorderQuestions: async (paperId: string, order: ReorderItem[]): Promise<QuestionPaperQuestion[]> => {
    try {
      const {data} = await axiosClient.put<{data: QuestionPaperQuestion[]}>(
        Endpoints.admin.examPaper_questionsReorder(paperId),
        {order},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to reorder questions.');
    }
  },

  uploadQuestionImage: async (paperId: string, questionId: string, imageUri: string): Promise<QuestionPaperQuestion> => {
    try {
      const form = new FormData();
      form.append('image', {uri: imageUri, type: 'image/jpeg', name: 'question.jpg'} as any);
      const {data} = await axiosClient.post<{data: QuestionPaperQuestion}>(
        Endpoints.admin.examPaper_questionImage(paperId, questionId),
        form,
        {headers: {'Content-Type': 'multipart/form-data'}},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to upload image.');
    }
  },
};

export {api as adminExamPapersApi};

// ---- Hooks ------------------------------------------------------------------

export const useAdminExamPapers = (params?: AdminExamPapersParams) =>
  useQuery({queryKey: QK.list(params), queryFn: () => api.list(params)});

export const useAdminExamPaperDetail = (paperId: string) =>
  useQuery({queryKey: QK.detail(paperId), queryFn: () => api.detail(paperId), enabled: !!paperId});

const invalidateAll = (qc: ReturnType<typeof useQueryClient>, paperId?: string) => {
  qc.invalidateQueries({queryKey: ['adminExamPapers']});
  if (paperId) qc.invalidateQueries({queryKey: QK.detail(paperId)});
};

export const useCreateAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExamPaperInput) => api.create(input),
    onSuccess: () => invalidateAll(qc),
  });
};

export const useUpdateAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, input}: {paperId: string; input: UpdateExamPaperInput}) => api.update(paperId, input),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useDeleteAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.remove(paperId),
    onSuccess: () => invalidateAll(qc),
  });
};

export const usePublishAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.publish(paperId),
    onSuccess: (_d, paperId) => invalidateAll(qc, paperId),
  });
};

export const useUnpublishAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.unpublish(paperId),
    onSuccess: (_d, paperId) => invalidateAll(qc, paperId),
  });
};

export const useArchiveAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.archive(paperId),
    onSuccess: (_d, paperId) => invalidateAll(qc, paperId),
  });
};

export const useDuplicateAdminExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, input}: {paperId: string; input?: DuplicatePaperInput}) => api.duplicate(paperId, input),
    onSuccess: () => invalidateAll(qc),
  });
};

export const useAdminAddQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, input}: {paperId: string; input: CreateQuestionInput}) => api.addQuestion(paperId, input),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useAdminUpdateQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, questionId, input}: {paperId: string; questionId: string; input: UpdateQuestionInput}) =>
      api.updateQuestion(paperId, questionId, input),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useAdminDeleteQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, questionId}: {paperId: string; questionId: string}) =>
      api.removeQuestion(paperId, questionId),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useAdminReorderQuestions = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, order}: {paperId: string; order: ReorderItem[]}) =>
      api.reorderQuestions(paperId, order),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};
