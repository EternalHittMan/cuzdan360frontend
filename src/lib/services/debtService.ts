import { fetchAuth } from '@/lib/api';
import { CreateDebtRequest, UpdateDebtRequest, UserDebt } from "@/lib/types";

export const getDebts = async (): Promise<UserDebt[]> => {
    return fetchAuth('/api/Debts');
};

export const createDebt = async (data: CreateDebtRequest): Promise<UserDebt> => {
    return fetchAuth('/api/Debts', {
        method: 'POST',
        body: JSON.stringify(data)
    });
};

export const updateDebt = async (id: number, data: UpdateDebtRequest): Promise<UserDebt> => {
    return fetchAuth(`/api/Debts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
};

export const deleteDebt = async (id: number): Promise<void> => {
    return fetchAuth(`/api/Debts/${id}`, {
        method: 'DELETE'
    });
};
