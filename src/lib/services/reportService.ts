import { fetchAuth } from '@/lib/api';
import { FinancialReport } from '@/lib/types';

export const getFinancialReport = async (): Promise<FinancialReport> => {
    return fetchAuth('/api/Reports/overview');
};
