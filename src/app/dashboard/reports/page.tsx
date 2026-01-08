"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from "@/components/layout/page-header";
import { getFinancialReport } from '@/lib/services/reportService';
import { FinancialReport } from '@/lib/types';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend,
  Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip,
  XAxis, YAxis, RadialBarChart, RadialBar, PolarAngleAxis,
  Radar, RadarChart, PolarGrid, PolarRadiusAxis
} from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, ShieldCheck, Wallet, Activity, Zap, Target, Umbrella, Scale, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { AiRecommendationsSection } from "@/components/reports/ai/ai-recommendations-section";
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function ReportsPage() {
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentChartIndex, setCurrentChartIndex] = useState(0);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await getFinancialReport();
        setReport(data);
      } catch (error) {
        console.error("Failed to load report", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Mali İstihbarat" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!report) return null;

  // --- Helpers ---
  const survivalColor = report.survivalMonths < 3 ? "#ef4444" : report.survivalMonths < 6 ? "#f59e0b" : "#22c55e";
  const savingsColor = report.savingsRate < 0 ? "#ef4444" : report.savingsRate < 20 ? "#f59e0b" : "#22c55e";

  // Data for Radar Chart
  const healthData = [
    { subject: 'Likidite', A: report.financialHealth?.liquidityScore || 0, fullMark: 100 },
    { subject: 'Borç Gücü', A: report.financialHealth?.solvencyScore || 0, fullMark: 100 },
    { subject: 'Büyüme', A: report.financialHealth?.growthScore || 0, fullMark: 100 },
    { subject: 'İstikrar', A: report.financialHealth?.stabilityScore || 0, fullMark: 100 },
    { subject: 'Çeşitlilik', A: report.financialHealth?.diversificationScore || 0, fullMark: 100 },
  ];

  // --- SLIDER CHARTS CONFIGURATION ---
  const sliderCharts = [
    {
      title: "Gelir & Gider Dengesi",
      description: "Aylık nakit akışı ve net değişim (Yeşil: Gelir, Kırmızı: Gider)",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={report.monthlyLayout} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₺${val / 1000}k`} />
            <Tooltip
              cursor={{ fill: 'hsl(var(--accent)/0.1)' }}
              contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
              formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
            />
            <Legend verticalAlign="top" height={36} />
            <Bar dataKey="income" name="Gelir" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={20} />
            <Bar dataKey="expense" name="Gider" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
            <Line type="monotone" dataKey="netChange" name="Net Değişim" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
          </BarChart>
        </ResponsiveContainer>
      )
    },
    {
      title: "Net Varlık Gelişimi",
      description: "Sermaye birikim trendi (Varlıklar - Borçlar)",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={report.monthlyLayout} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₺${val / 1000}k`} />
            <Tooltip
              contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
              labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
              formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
            />
            <Area type="monotone" dataKey="netChange" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorNet)" />
          </AreaChart>
        </ResponsiveContainer>
      )
    },
    {
      title: "Kategori Bazlı Harcama Trendi",
      description: "Aylık değişimde harcamaların kırılımı",
      render: () => {
        // Transform Data for Recharts (Flattening the nested dictionary)
        // Defensive check: report.categoryTrends might be undefined if backend is outdated
        const trends = report.categoryTrends || [];
        const data = trends.map(t => ({
          month: t.month,
          ...t.categoryAmounts
        }));
        // Get dynamic keys
        const keys = Array.from(new Set(trends.flatMap(t => Object.keys(t.categoryAmounts))));
        const colors = ["#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981", "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#d946ef"];

        if (trends.length === 0) {
          return (
            <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
              Veri yükleniyor veya bulunamadı... (Backend'i yeniden başlatmayı deneyin)
            </div>
          );
        }

        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₺${val / 1000}k`} />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              />
              <Legend verticalAlign="top" height={36} />
              {keys.map((key, index) => (
                <Bar key={key} dataKey={key} stackId="a" fill={colors[index % colors.length]} radius={[0, 0, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
      }
    },
    {
      title: "Gelecek Simülasyonu (12 Ay)",
      description: "Mevcut tasarruf hızıyla beklenen servet büyümesi",
      render: () => {
        const projData = report.wealthProjection || [];
        if (projData.length === 0) return <div className="flex h-full items-center justify-center text-muted-foreground">Veri yok</div>;

        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={projData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₺${val / 1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
                formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#8b5cf6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorProj)"
                strokeDasharray="5 5"
              />
            </AreaChart>
          </ResponsiveContainer>
        );
      }
    },
    {
      title: "Harcama Pusulası (Haftalık)",
      description: "Hangi günlerde daha çok harcıyorsunuz?",
      render: () => {
        const weekData = report.weeklyTurnover || [];
        if (weekData.length === 0) return <div className="flex h-full items-center justify-center text-muted-foreground">Veri yok</div>;

        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="dayName" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => val.substring(0, 3)} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                cursor={{ fill: 'hsl(var(--accent)/0.2)' }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {weekData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`hsl(var(--primary)/${0.5 + (entry.amount / (Math.max(...weekData.map(w => w.amount)) || 1)) * 0.5})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      }
    }
  ];

  const nextChart = () => setCurrentChartIndex((prev) => (prev + 1) % sliderCharts.length);
  const prevChart = () => setCurrentChartIndex((prev) => (prev - 1 + sliderCharts.length) % sliderCharts.length);

  // Expense Structure Colors & Metrics
  const structure = report.expenseStructure || { fixedCosts: 0, variableCosts: 0, savings: 0, flexibilityScore: 0 };
  const flexColor = structure.flexibilityScore < 30 ? "text-red-500" : structure.flexibilityScore < 60 ? "text-yellow-500" : "text-green-500";

  return (
    <div className="min-h-screen pb-20">
      <PageHeader title="Mali Raporlar" />

      <main className="p-4 md:p-6 space-y-6">

        {/* 1. TOP ROW: VITAL SIGNS (Compact Summary) */}
        {/* 1. TOP ROW: VITAL SIGNS (Compact Summary) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* NET WORTH */}
          <Card className="bg-gradient-to-br from-card to-accent/50 border-input">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Varlık</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {report.totalNetWorth.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center">
                <span className={cn("flex items-center mr-1", report.totalProfitLoss >= 0 ? "text-green-500" : "text-red-500")}>
                  {report.totalProfitLoss >= 0 ? "+" : ""}{Math.abs(report.totalProfitLossPercent).toFixed(1)}%
                </span>
                toplam getiri
              </p>
            </CardContent>
          </Card>

          {/* RUNWAY */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Runway (Ömür)</CardTitle>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums" style={{ color: survivalColor }}>
                {report.survivalMonths > 120 ? "∞" : report.survivalMonths} <span className="text-sm text-foreground">Ay</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Sıfır gelirle hayatta kalma süresi
              </p>
            </CardContent>
          </Card>

          {/* BURN RATE */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aylık Yakım</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums text-red-500/90">
                {report.monthlyBurnRate.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Ortalama sabit gider
              </p>
            </CardContent>
          </Card>

          {/* SAVINGS RATE */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tasarruf</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums" style={{ color: savingsColor }}>
                %{report.savingsRate.toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Hedeflenen: %20+
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 2. MIDDLE ROW: STRATEGIC & HEALTH */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* RADAR CHART: FINANCIAL HEALTH */}
          <Card className="lg:col-span-1 border-muted/60 bg-gradient-to-b from-card to-background">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Finansal Sağlık</CardTitle>
                  <CardDescription>5 Eksenli Analiz</CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono uppercase tracking-wider">
                  {report.financialIdentity || "Analiz"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center -ml-6">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={healthData}>
                  <PolarGrid stroke="hsl(var(--muted))" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Skor"
                    dataKey="A"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="#8b5cf6"
                    fillOpacity={0.3}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground justify-center border-t border-border/40 pt-3 bg-muted/20">
              Güçlü Yön: {healthData.reduce((prev, current) => (prev.A > current.A) ? prev : current).subject}
            </CardFooter>
          </Card>

          {/* CHART SLIDER: TRENDS & ANALYTICS */}
          <Card className="lg:col-span-2 relative overflow-hidden group">
            <CardHeader className="relative z-10 flex flex-row items-center justify-between">
              <div>
                <CardTitle>{sliderCharts[currentChartIndex].title}</CardTitle>
                <CardDescription>{sliderCharts[currentChartIndex].description}</CardDescription>
              </div>
              {/* Navigation Buttons */}
              <div className="flex items-center gap-1">
                <div className="flex gap-1">
                  {sliderCharts.map((_, idx) => (
                    <div
                      key={idx}
                      className={cn("w-2 h-2 rounded-full transition-all", currentChartIndex === idx ? "bg-primary w-4" : "bg-muted")}
                    />
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent className="h-[345px] relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentChartIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="w-full h-full"
                >
                  {sliderCharts[currentChartIndex].render()}
                </motion.div>
              </AnimatePresence>

              {/* Hover Navigation */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 hover:bg-background backdrop-blur-sm z-20"
                onClick={prevChart}
              >
                <ChevronLeft className="h-8 w-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 hover:bg-background backdrop-blur-sm z-20"
                onClick={nextChart}
              >
                <ChevronRight className="h-8 w-8" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 3. BOTTOM ROW: BREAKDOWN */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* ASSET ALLOCATION (Donut) */}
          <Card>
            <CardHeader>
              <CardTitle>Varlık Dağılımı</CardTitle>
              <CardDescription>Portföy Çeşitliliği</CardDescription>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={report.assetAllocation}
                    dataKey="value"
                    nameKey="assetType"
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={80}
                    paddingAngle={2}
                    stroke="hsl(var(--background))" strokeWidth={2}
                  >
                    {report.assetAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.colorCode} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* INCOME SOURCES (Donut - New) */}
          <Card>
            <CardHeader>
              <CardTitle>Gelir Kaynakları</CardTitle>
              <CardDescription>Kazanç Dağılımı</CardDescription>
            </CardHeader>
            <CardContent className="h-[250px]">
              {report.incomeSources?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={report.incomeSources}
                      dataKey="amount"
                      nameKey="sourceName"
                      cx="50%" cy="50%"
                      innerRadius={50} outerRadius={80}
                      paddingAngle={2}
                      stroke="hsl(var(--background))" strokeWidth={2}
                    >
                      {report.incomeSources.map((entry, index) => (
                        <Cell key={`cell-inc-${index}`} fill={entry.colorCode} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground opacity-50 flex-col">
                  <Wallet size={32} className="mb-2" />
                  <span className="text-xs">Gelir verisi yok</span>
                </div>
              )}
            </CardContent>
          </Card>


          {/* EXPENSE CATEGORIES (Bar) */}
          <Card>
            <CardHeader>
              <CardTitle>Gider Analizi</CardTitle>
              <CardDescription>En büyük harcama kalemleri</CardDescription>
            </CardHeader>
            <CardContent className="h-[250px] pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={report.topExpenseCategories} margin={{ left: 10, right: 10, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="categoryName" type="category" width={80} stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--accent)/0.1)' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    formatter={(value: number) => value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                  />
                  <Bar dataKey="amount" fill="#f43f5e" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* UPCOMING BILLS (List) */}
          <Card>
            <CardHeader>
              <CardTitle>Yaklaşan Ödemeler</CardTitle>
              <CardDescription>30 Günlük Projeksiyon</CardDescription>
            </CardHeader>
            <CardContent className="h-[250px] overflow-y-auto pr-2">
              <div className="space-y-3">
                {report.upcomingPayments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                    <Umbrella size={32} className="mb-2" />
                    <p className="text-sm">Ödeme planı temiz</p>
                  </div>
                ) : (
                  report.upcomingPayments.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-lg border bg-card/50 hover:bg-accent/50 transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "flex items-center justify-center w-8 h-8 rounded-full bg-accent text-accent-foreground font-bold text-xs",
                          item.daysLeft < 3 ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : ""
                        )}>
                          {item.daysLeft}g
                        </div>
                        <div>
                          <div className="font-medium text-sm group-hover:text-primary transition-colors">{item.title}</div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
                            {new Date(item.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                          </div>
                        </div>
                      </div>
                      <div className="font-bold text-sm tabular-nums">
                        {item.amount.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* 4. EXPENSE STRUCTURE ANALYSIS */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 bg-gradient-to-br from-card to-secondary/20">
            <CardHeader>
              <CardTitle>Esneklik Skoru</CardTitle>
              <CardDescription>Mali Manevra Kabiliyeti</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pt-2">
              <div className={cn("text-5xl font-extrabold mb-2", flexColor)}>
                {structure.flexibilityScore}
              </div>
              <div className="w-full bg-secondary h-3 rounded-full overflow-hidden">
                <div
                  className={cn("h-full transition-all", flexColor.replace('text-', 'bg-'))}
                  style={{ width: `${structure.flexibilityScore}%` }}
                />
              </div>
              <p className="text-xs text-center text-muted-foreground mt-4">
                Gelirinizin <span className="font-semibold text-foreground">%{(100 - (structure.fixedCosts / (structure.fixedCosts + structure.variableCosts + structure.savings || 1) * 100)).toFixed(0)}</span>'i serbest.
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Gider Yapısı</CardTitle>
              <CardDescription>Sabit vs Değişken Maliyet Dengesi</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Helper vars */}
              {(() => {
                const totalFlow = structure.fixedCosts + structure.variableCosts + structure.savings || 1;
                return (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center text-muted-foreground"><Layers className="w-4 h-4 mr-2" /> Sabit Giderler (Kira, Fatura)</span>
                        <span className="font-bold">{structure.fixedCosts.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</span>
                      </div>
                      <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full" style={{ width: `${(structure.fixedCosts / totalFlow) * 100}%` }} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center text-muted-foreground"><Zap className="w-4 h-4 mr-2" /> Değişken Harcamalar</span>
                        <span className="font-bold">{structure.variableCosts.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</span>
                      </div>
                      <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                        <div className="bg-yellow-500 h-full" style={{ width: `${(structure.variableCosts / totalFlow) * 100}%` }} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center text-muted-foreground"><Target className="w-4 h-4 mr-2" /> Tasarruf Kapasitesi</span>
                        <span className="font-bold text-green-500">{structure.savings.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</span>
                      </div>
                      <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                        <div className="bg-green-500 h-full" style={{ width: `${(structure.savings / totalFlow) * 100}%` }} />
                      </div>
                    </div>
                  </>
                );
              })()}
            </CardContent>
          </Card>
        </div>

        {/* 5. STRATEGIC ADVICE (AI) */}
        <div className="mt-8">
          <AiRecommendationsSection />
        </div>

      </main >
    </div >
  );
}
