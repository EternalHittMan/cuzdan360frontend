
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { DebtsTable } from "@/components/debts/debts-table";
import { BackgroundGradient } from '@/components/ui/background-gradient';
import { AddDebtForm } from "@/components/debts/add-debt-form";
import { getDebts, deleteDebt } from '@/lib/services/debtService';
import { useToast } from "@/hooks/use-toast";
import type { UserDebt } from "@/lib/types";

export default function DebtsPage() {
  const { toast } = useToast();
  const [debts, setDebts] = useState<UserDebt[]>([]); // GÜNCELLENDİ: UserDebt[]
  const [isLoading, setIsLoading] = useState(true);

  const fetchDebts = useCallback(async () => { // GÜNCELLENDİ: fetchDebts
    try {
      setIsLoading(true);
      const data = await getDebts();
      setDebts(data); // GÜNCELLENDİ
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Borç listesi yüklenemedi.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDebts(); // GÜNCELLENDİ
  }, [fetchDebts]);

  const handleDeleteDebt = async (id: number) => { // GÜNCELLENDİ: handleDeleteDebt
    if (!confirm("Bu borcu silmek istediğinize emin misiniz?")) return;

    try {
      await deleteDebt(id); // GÜNCELLENDİ: deleteDebt
      toast({
        title: "Başarılı",
        description: "Borç silindi.",
      });
      fetchDebts(); // Refresh list
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Borç silinirken bir hata oluştu.",
      });
    }
  };

  return (
    <>
      <PageHeader title="Borç Yönetimi" />
      <main className="p-4 md:p-6">
        <div className="space-y-6">
          <AddDebtForm onDebtAdded={fetchDebts} />
          <BackgroundGradient className="rounded-lg" animate={false}>
            <Card>
              <CardHeader>
                <CardTitle>Tüm Borçlar</CardTitle>
              </CardHeader>
              <CardContent>
                <DebtsTable debts={debts} onDelete={handleDeleteDebt} />
              </CardContent>
            </Card>
          </BackgroundGradient>
        </div>
      </main>
    </>
  );
}
