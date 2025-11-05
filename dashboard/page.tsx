'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { OverviewCards } from '@/components/dashboard/overview-cards';
import { AssetAllocationChart } from '@/components/dashboard/asset-allocation-chart';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { UpcomingPayments } from '@/components/dashboard/upcoming-payments';
import { NewsFeed } from '@/components/dashboard/news-feed';
import { CurrencyTicker } from '@/components/dashboard/currency-ticker';
import { BackgroundGradient } from '@/components/ui/background-gradient';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function DashboardPage() {
  return (
    <div className="min-h-screen">
      <PageHeader title="Panel" />
      <div className="p-4 md:p-6 space-y-6">
        <OverviewCards />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <BackgroundGradient className="rounded-lg h-full lg:col-span-2" animate={false}>
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle>Varlık Dağılımı</CardTitle>
                <CardDescription>Yatırım portföyünüzün dağılımı.</CardDescription>
              </CardHeader>
              <CardContent>
                <AssetAllocationChart />
              </CardContent>
            </Card>
          </BackgroundGradient>

          <BackgroundGradient className="rounded-lg h-full lg:col-span-2" animate={false}>
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle>Son İşlemler</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <ScrollArea className="h-full">
                  <RecentTransactions />
                </ScrollArea>
              </CardContent>
            </Card>
          </BackgroundGradient>

          <BackgroundGradient className="rounded-lg h-full" animate={false}>
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle>Yaklaşan Ödemeler</CardTitle>
                <CardDescription>
                  Bu ay yapılması gereken ödemeler.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                 <ScrollArea className="h-full">
                  <UpcomingPayments />
                </ScrollArea>
              </CardContent>
            </Card>
          </BackgroundGradient>

          <BackgroundGradient className="rounded-lg h-full" animate={false}>
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle>Finans Haberleri</CardTitle>
                <CardDescription>Piyasalardan son gelişmeler.</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <ScrollArea className="h-full">
                  <NewsFeed />
                </ScrollArea>
              </CardContent>
            </Card>
          </BackgroundGradient>
        </div>

        <div>
          <CurrencyTicker />
        </div>
      </div>
    </div>
  );
}
