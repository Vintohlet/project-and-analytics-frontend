import { httpClient } from '@/shared/api/httpClient';
import type { LedgerResponse } from '../model/types';

export const dataGridApi = {
  async getLedger(limit = 2500): Promise<LedgerResponse> {
    const { data } = await httpClient.get<LedgerResponse>('/tasks/ledger', {
      params: { limit },
    });
    return data;
  },
};
