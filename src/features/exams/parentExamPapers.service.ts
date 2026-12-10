import {useQuery} from '@tanstack/react-query';
import {axiosClient} from '../../core/api/axiosClient';
import {Endpoints} from '../../core/api/apiConfig';
import {rethrowApiError} from '../../core/api/apiError';
import type {Paginated} from '../../shared/types';
import type {ParentQuestionPaperListItem, ParentQuestionPaperDetail} from '../../shared/types/exam';

export interface ParentExamPapersParams {
  studentId: string;
  page?: number;
  pageSize?: number;
}

const parentExamPapersApi = {
  list: async (params: ParentExamPapersParams): Promise<Paginated<ParentQuestionPaperListItem>> => {
    try {
      const {data} = await axiosClient.get<{data: Paginated<ParentQuestionPaperListItem>}>(
        Endpoints.students.examPapers,
        {params},
      );
      return data.data;
    } catch (e) {
      console.error('parentExamPapersApi.list failed', e);
      rethrowApiError(e, 'Failed to load question papers.');
    }
  },

  detail: async (paperId: string, studentId: string): Promise<ParentQuestionPaperDetail> => {
    try {
      const {data} = await axiosClient.get<{data: ParentQuestionPaperDetail}>(
        Endpoints.students.examPaper_byId(paperId),
        {params: {studentId}},
      );
      return data.data;
    } catch (e) {
      console.error('parentExamPapersApi.detail failed', e);
      rethrowApiError(e, 'Failed to load question paper.');
    }
  },
};

export const useParentExamPapers = (params: ParentExamPapersParams) =>
  useQuery({
    queryKey: ['parentExamPapers', params],
    queryFn: () => parentExamPapersApi.list(params),
    enabled: !!params.studentId,
  });

export const useParentExamPaperDetail = (paperId: string, studentId: string) =>
  useQuery({
    queryKey: ['parentExamPaperDetail', paperId, studentId],
    queryFn: () => parentExamPapersApi.detail(paperId, studentId),
    enabled: !!paperId && !!studentId,
  });
