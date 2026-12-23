import {useQuery} from '@tanstack/react-query';
import {axiosClient} from '../../core/api/axiosClient';
import {Endpoints} from '../../core/api/apiConfig';
import {rethrowApiError} from '../../core/api/apiError';

export interface AcademicSession {
  id: string;
  name: string;
  isCurrent: boolean;
}

const api = {
  list: async (): Promise<AcademicSession[]> => {
    try {
      const {data} = await axiosClient.get<{data: AcademicSession[]}>(Endpoints.academicSessions);
      return data.data;
    } catch (e) {
      throw rethrowApiError(e, 'Failed to load academic sessions.');
    }
  },
};

export const useAcademicSessions = () =>
  useQuery({queryKey: ['academicSessions'], queryFn: api.list, staleTime: 5 * 60 * 1000});
