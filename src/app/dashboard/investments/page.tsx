
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { InvestmentsTable } from "@/components/investments/investments-table";
import { BackgroundGradient } from '@/components/ui/background-gradient';
import { AddAssetForm } from "@/components/investments/add-asset-form";
import { getAssets, deleteAsset } from '@/lib/services/assetService';
import { useToast } from "@/hooks/use-toast";
import type { UserAsset } from "@/lib/types";

export default function InvestmentsPage() {
  const { toast } = useToast();
  const [assets, setAssets] = useState<UserAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAssets = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAssets();
      setAssets(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Varlık listesi yüklenemedi.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleDeleteAsset = async (id: number) => {
    if (!confirm("Bu varlığı silmek istediğinize emin misiniz?")) return;

    try {
      await deleteAsset(id);
      toast({
        title: "Başarılı",
        description: "Varlık silindi.",
      });
      fetchAssets(); // Refresh list
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Varlık silinirken bir hata oluştu.",
      });
    }
  };

  return (
    <>
      <PageHeader title="Varlıklarım" />
      <main className="p-4 md:p-6">
        <div className="space-y-6">
          <AddAssetForm onAssetAdded={fetchAssets} />
          <BackgroundGradient className="rounded-lg" animate={false}>
            <Card>
              <CardHeader>
                <CardTitle>Varlıklarım</CardTitle>
              </CardHeader>
              <CardContent>
                <InvestmentsTable assets={assets} onDelete={handleDeleteAsset} />
              </CardContent>
            </Card>
          </BackgroundGradient>
        </div>
      </main>
    </>
  );
}
