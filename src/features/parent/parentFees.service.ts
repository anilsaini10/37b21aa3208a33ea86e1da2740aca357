/** Parent fee details — real backend. Scoped to a child via `studentId`. */
import {useQuery} from '@tanstack/react-query';
import {axiosClient} from '../../core/api/axiosClient';
import {Endpoints} from '../../core/api/apiConfig';
import {rethrowApiError} from '../../core/api/apiError';
import type {ParentFeeData, ParentPaymentItem} from '../../shared/types';

export const parentFeesApi = {
  getFees: async (studentId: string, sessionYear?: number): Promise<ParentFeeData> => {
    try {
      const {data} = await axiosClient.get<ParentFeeData>(Endpoints.students.fees, {
        params: {studentId, sessionYear},
      });
      return data;
    } catch (e) {
      rethrowApiError(e, 'Failed to load fee details.');
    }
  },

  getReceipt: async (paymentId: string): Promise<ParentPaymentItem> => {
    try {
      const {data} = await axiosClient.get<ParentPaymentItem>(Endpoints.students.feeReceipt(paymentId));
      return data;
    } catch (e) {
      rethrowApiError(e, 'Failed to load payment receipt.');
    }
  },
};

export const useParentFees = (studentId: string, sessionYear?: number) =>
  useQuery({
    queryKey: ['parentFees', studentId, sessionYear],
    queryFn: () => parentFeesApi.getFees(studentId, sessionYear),
    enabled: !!studentId,
  });

export const usePaymentReceipt = (paymentId: string) =>
  useQuery({
    queryKey: ['paymentReceipt', paymentId],
    queryFn: () => parentFeesApi.getReceipt(paymentId),
    enabled: !!paymentId,
  });
