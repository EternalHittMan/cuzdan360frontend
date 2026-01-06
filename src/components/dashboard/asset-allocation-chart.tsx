"use client";

import { Pie, PieChart, Cell } from "recharts";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig
} from "@/components/ui/chart";
import type { ChartDataPoint } from "@/lib/types";

import { useRouter } from "next/navigation";

interface AssetAllocationChartProps {
    data: ChartDataPoint[];
}

export function AssetAllocationChart({ data }: AssetAllocationChartProps) {
    const router = useRouter();

    // Ultrathink Color Mapping
    const getColor = (label: string, index: number) => {
        const l = label.toLowerCase();
        if (l.includes("altın") || l.includes("emtia") || l.includes("gold")) return "hsl(45, 90%, 55%)"; // Gold/Amber
        if (l.includes("nakit") || l.includes("cash")) return "hsl(145, 80%, 40%)"; // Green
        if (l.includes("hisse") || l.includes("stock")) return "hsl(210, 90%, 55%)"; // Blue
        if (l.includes("kripto") || l.includes("crypto") || l.includes("btc")) return "hsl(260, 90%, 65%)"; // Purple
        if (l.includes("fon") || l.includes("fund")) return "hsl(180, 70%, 50%)"; // Cyan
        if (l.includes("borç") || l.includes("debt") || l.includes("kredi")) return "hsl(0, 85%, 60%)"; // Red (Debt)
        if (l.includes("diğer")) return "hsl(0, 0%, 60%)"; // Gray

        return `hsl(var(--chart-${(index % 5) + 1}))`; // Fallback
    };

    const chartData = data?.map((d, index) => ({
        ...d,
        fill: getColor(d.label, index)
    })) || [];

    const chartConfig = {
        value: {
            label: "Değer (TL)",
        },
        ...Object.fromEntries(chartData.map(d => [d.label.toLowerCase(), { label: d.label, color: d.fill }])),
    } satisfies ChartConfig;

    if (chartData.length === 0) {
        return <div className="flex items-center justify-center h-[350px] text-muted-foreground">Veri yok.</div>;
    }

    return (
        <ChartContainer
            config={chartConfig}
            className="h-[350px] w-full cursor-pointer hover:opacity-90 transition-all duration-200 hover:scale-[1.01]"
            onClick={() => router.push('/dashboard/reports')}
        >
            <PieChart className="cursor-pointer">
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={50}
                    strokeWidth={5}
                    className="cursor-pointer"
                >
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} className="cursor-pointer hover:opacity-80" />
                    ))}
                </Pie>
            </PieChart>
        </ChartContainer>
    );
}