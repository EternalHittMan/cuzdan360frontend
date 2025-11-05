
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { BackgroundGradient } from '@/components/ui/background-gradient';

export default function TransactionsPage() {
  return (
    <>
      <PageHeader title="İşlemler" />
      <main className="p-4 md:p-6">
        <div className="space-y-6">
          <BackgroundGradient className="rounded-lg" animate={false}>
           <Card>
             <CardHeader>
               <CardTitle>Tüm İşlemler</CardTitle>
             </CardHeader>
             <CardContent>
               <TransactionsTable />
             </CardContent>
           </Card>
           </BackgroundGradient>
        </div>
      </main>
    </>
  );
}
