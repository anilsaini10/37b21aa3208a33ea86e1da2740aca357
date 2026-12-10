import {useQuery} from '@tanstack/react-query';
import {axiosClient} from '../../core/api/axiosClient';
import {Endpoints} from '../../core/api/apiConfig';
import {rethrowApiError} from '../../core/api/apiError';
import type {Paginated} from '../../shared/types';
import type {TeacherQuestionPaperListItem, TeacherQuestionPaperDetail} from '../../shared/types/exam';

export interface ExamPapersParams {
  page?: number;
  pageSize?: number;
  classId?: string;
  subjectId?: string;
  academicSessionId?: string;
  search?: string;
}

const teacherExamPapersApi = {
  list: async (params?: ExamPapersParams): Promise<Paginated<TeacherQuestionPaperListItem>> => {
    try {
      const {data} = await axiosClient.get<{data: Paginated<TeacherQuestionPaperListItem>}>(
        Endpoints.teacher.examPapers,
        {params},
      );
      return data.data;
    } catch (e) {
      console.error('teacherExamPapersApi.list failed', e);
      rethrowApiError(e, 'Failed to load question papers.');
    }
  },

  detail: async (paperId: string): Promise<TeacherQuestionPaperDetail> => {
    try {
      const {data} = await axiosClient.get<{data: TeacherQuestionPaperDetail}>(
        Endpoints.teacher.examPaper_byId(paperId),
      );
      return data.data;
    } catch (e) {
      console.error('teacherExamPapersApi.detail failed', e);
      rethrowApiError(e, 'Failed to load question paper.');
    }
  },
};

export const useTeacherExamPapers = (params?: ExamPapersParams) =>
  useQuery({
    queryKey: ['teacherExamPapers', params],
    queryFn: () => teacherExamPapersApi.list(params),
  });

export const useTeacherExamPaperDetail = (paperId: string) =>
  useQuery({
    queryKey: ['teacherExamPaperDetail', paperId],
    queryFn: () => teacherExamPapersApi.detail(paperId),
    enabled: !!paperId,
  });
