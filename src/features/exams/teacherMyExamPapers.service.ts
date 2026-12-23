import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {axiosClient} from '../../core/api/axiosClient';
import {Endpoints} from '../../core/api/apiConfig';
import {rethrowApiError} from '../../core/api/apiError';
import type {Paginated} from '../../shared/types';
import type {
  MyExamPaperListItem,
  MyExamPaperDetail,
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

export interface MyExamPapersParams {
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
  list: (p?: MyExamPapersParams) => ['myExamPapers', p] as const,
  detail: (id: string) => ['myExamPaperDetail', id] as const,
};

const api = {
  list: async (params?: MyExamPapersParams): Promise<Paginated<MyExamPaperListItem>> => {
    try {
      const {data} = await axiosClient.get<{data: Paginated<MyExamPaperListItem>}>(
        Endpoints.teacher.myExamPapers,
        {params},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to load your exam papers.');
    }
  },

  detail: async (paperId: string): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.get<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPaper_byId(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to load exam paper.');
    }
  },

  create: async (input: CreateExamPaperInput): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.post<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPapers,
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to create exam paper.');
    }
  },

  update: async (paperId: string, input: UpdateExamPaperInput): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPaper_byId(paperId),
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to update exam paper.');
    }
  },

  remove: async (paperId: string): Promise<void> => {
    try {
      await axiosClient.delete(Endpoints.teacher.myExamPaper_byId(paperId));
    } catch (e) {
      throw rethrowApiError(e, 'Failed to delete exam paper.');
    }
  },

  publish: async (paperId: string): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPaper_publish(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to publish exam paper.');
    }
  },

  unpublish: async (paperId: string): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPaper_unpublish(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to unpublish exam paper.');
    }
  },

  archive: async (paperId: string): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.patch<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPaper_archive(paperId),
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to archive exam paper.');
    }
  },

  duplicate: async (paperId: string, input?: DuplicatePaperInput): Promise<MyExamPaperDetail> => {
    try {
      const {data} = await axiosClient.post<{data: MyExamPaperDetail}>(
        Endpoints.teacher.myExamPaper_duplicate(paperId),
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
        Endpoints.teacher.myExamPaper_pdf(paperId),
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
        Endpoints.teacher.myExamPaper_questions(paperId),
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
        Endpoints.teacher.myExamPaper_questionsBulk(paperId),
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
        Endpoints.teacher.myExamPaper_question_byId(paperId, questionId),
        input,
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to update question.');
    }
  },

  removeQuestion: async (paperId: string, questionId: string): Promise<void> => {
    try {
      await axiosClient.delete(Endpoints.teacher.myExamPaper_question_byId(paperId, questionId));
    } catch (e) {
      throw rethrowApiError(e, 'Failed to delete question.');
    }
  },

  reorderQuestions: async (paperId: string, order: ReorderItem[]): Promise<QuestionPaperQuestion[]> => {
    try {
      const {data} = await axiosClient.put<{data: QuestionPaperQuestion[]}>(
        Endpoints.teacher.myExamPaper_questionsReorder(paperId),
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
        Endpoints.teacher.myExamPaper_questionImage(paperId, questionId),
        form,
        {headers: {'Content-Type': 'multipart/form-data'}},
      );
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to upload image.');
    }
  },
};

export {api as teacherMyExamPapersApi};

// ---- Hooks ------------------------------------------------------------------

export const useMyExamPapers = (params?: MyExamPapersParams) =>
  useQuery({queryKey: QK.list(params), queryFn: () => api.list(params)});

export const useMyExamPaperDetail = (paperId: string) =>
  useQuery({queryKey: QK.detail(paperId), queryFn: () => api.detail(paperId), enabled: !!paperId});

const invalidateAll = (qc: ReturnType<typeof useQueryClient>, paperId?: string) => {
  qc.invalidateQueries({queryKey: ['myExamPapers']});
  if (paperId) qc.invalidateQueries({queryKey: QK.detail(paperId)});
  qc.invalidateQueries({queryKey: ['teacherExamPapers']});
};

export const useCreateMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExamPaperInput) => api.create(input),
    onSuccess: () => invalidateAll(qc),
  });
};

export const useUpdateMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, input}: {paperId: string; input: UpdateExamPaperInput}) => api.update(paperId, input),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useDeleteMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.remove(paperId),
    onSuccess: () => invalidateAll(qc),
  });
};

export const usePublishMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.publish(paperId),
    onSuccess: (_d, paperId) => invalidateAll(qc, paperId),
  });
};

export const useUnpublishMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.unpublish(paperId),
    onSuccess: (_d, paperId) => invalidateAll(qc, paperId),
  });
};

export const useArchiveMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => api.archive(paperId),
    onSuccess: (_d, paperId) => invalidateAll(qc, paperId),
  });
};

export const useDuplicateMyExamPaper = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, input}: {paperId: string; input?: DuplicatePaperInput}) => api.duplicate(paperId, input),
    onSuccess: () => invalidateAll(qc),
  });
};

export const useAddQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, input}: {paperId: string; input: CreateQuestionInput}) => api.addQuestion(paperId, input),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useUpdateQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, questionId, input}: {paperId: string; questionId: string; input: UpdateQuestionInput}) =>
      api.updateQuestion(paperId, questionId, input),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useDeleteQuestion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, questionId}: {paperId: string; questionId: string}) =>
      api.removeQuestion(paperId, questionId),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};

export const useReorderQuestions = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({paperId, order}: {paperId: string; order: ReorderItem[]}) =>
      api.reorderQuestions(paperId, order),
    onSuccess: (_d, {paperId}) => invalidateAll(qc, paperId),
  });
};
