import { useState, useEffect } from 'react';
import { AIRecommendation, getAIRecommendations, mockRecommendations } from '@/lib/ai-data';

import { fetchAuth } from '@/lib/api';

export function useAIRecommendations() {
    // Initialize with mock data so it's not empty, but don't fetch automatically
    const [recommendations, setRecommendations] = useState<AIRecommendation[]>(mockRecommendations);
    const [isLoading, setIsLoading] = useState(false);

    const fetchRecs = async () => {
        try {
            setIsLoading(true);

            // 1. Fetch Real Advice from Backend
            const response = await fetchAuth('/api/Finance/advice'); // Returns { advice: string }

            // 2. Create AIRecommendation Object
            const realAdvice: AIRecommendation = {
                id: `ai-${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                title: 'Güncel Finansal Analiz',
                content: response.advice || "Şu an yeterli veri olmadığı için tavsiye oluşturulamadı.",
                type: 'general',
                impact: 'medium'
            };

            // 3. Combine with Mock History (for demo purposes)
            // In a real app, you might fetch history from backend too
            const combined = [realAdvice, ...mockRecommendations];

            setRecommendations(combined);
        } catch (error) {
            console.error("Failed to fetch AI recommendations", error);
            // Fallback to mocks on error
            setRecommendations(mockRecommendations);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        latestRecommendation: recommendations[0], // The first one
        history: recommendations.slice(1), // All except the first one
        allRecommendations: recommendations,
        isLoading,
        refresh: fetchRecs
    };
}
