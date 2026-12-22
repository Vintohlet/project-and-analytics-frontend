import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { dataGridApi } from '../api/dataGridApi';

export function useLedgerDatasetQuery(limit = 2500) {
  return useQuery({
    queryKey: queryKeys.tasks.ledger(limit),
    queryFn: () => dataGridApi.getLedger(limit),
    staleTime: 5 * 60_000,
  });
}
