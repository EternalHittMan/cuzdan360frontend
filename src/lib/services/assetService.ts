import { fetchAuth } from '@/lib/api';
import { AssetType, CreateAssetRequest, UpdateAssetRequest, UserAsset } from "@/lib/types";

export const getAssets = async (): Promise<UserAsset[]> => {
    return fetchAuth('/api/Assets');
};

export const createAsset = async (data: CreateAssetRequest): Promise<UserAsset> => {
    return fetchAuth('/api/Assets', {
        method: 'POST',
        body: JSON.stringify(data)
    });
};

export const updateAsset = async (id: number, data: UpdateAssetRequest): Promise<UserAsset> => {
    return fetchAuth(`/api/Assets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
};

export async function deleteAsset(id: number): Promise<void> {
    await fetchAuth(`/api/Assets/${id}`, {
        method: "DELETE",
    });
}

export interface SymbolSearchResult {
    symbol: string;
    name: string;
    type: string;
    exchange: string;
}

export async function searchAssets(query: string): Promise<SymbolSearchResult[]> {
    if (!query || query.length < 2) return [];
    try {
        const data = await fetchAuth(`/api/Assets/search?q=${encodeURIComponent(query)}`);
        return data as SymbolSearchResult[];
    } catch (error) {
        console.error("Search error:", error);
        return [];
    }
}
