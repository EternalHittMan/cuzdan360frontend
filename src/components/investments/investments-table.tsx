import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, TrendingUp, TrendingDown, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserAsset } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface InvestmentsTableProps {
  assets: UserAsset[];
  onDelete?: (id: number) => void;
}

export function InvestmentsTable({ assets, onDelete }: InvestmentsTableProps) {
  const formatCurrency = (value: number, currency: string = 'TRY') =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency,
    }).format(value);

  const formatPercent = (value: number) =>
    new Intl.NumberFormat('tr-TR', {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value / 100);

  // Group assets by category (fallback to assetType Name if category missing)
  const groupedAssets = assets.reduce((acc, asset) => {
    // Intelligent grouping fallback
    let groupName = asset.assetCategory || asset.assetType?.name || "Diğer";

    // Normalize some known types if backend data is raw
    if (groupName === 'Stock' || groupName === 'EQUITY' || groupName.toUpperCase() === 'HISSE SENEDI') groupName = 'Hisse Senetleri';
    if (groupName === 'Crypto' || groupName === 'CRYPTOCURRENCY' || groupName.toUpperCase() === 'KRIPTO VARLIKLAR') groupName = 'Kripto Varlıklar';
    if (groupName === 'Commodity' || groupName === 'METAL' || groupName.toUpperCase() === 'EMTIA') groupName = 'Emtia';
    if (groupName === 'Forex' || groupName === 'CURRENCY' || groupName.toUpperCase() === 'DOVIZ') groupName = 'Nakit / Döviz';
    if (groupName === 'Fund' || groupName === 'MUTUAL_FUND') groupName = 'Yatırım Fonları';

    if (!acc[groupName]) {
      acc[groupName] = {
        items: [],
        totalValue: 0,
        totalProfit: 0
      };
    }
    const currentPrice = asset.currentPrice || 0;
    const totalValue = asset.totalValue || (asset.amount * currentPrice);

    acc[groupName].items.push(asset);
    acc[groupName].totalValue += totalValue;

    return acc;
  }, {} as Record<string, { items: UserAsset[], totalValue: number, totalProfit: number }>);

  // Calculate Grand Total
  const grandTotal = Object.values(groupedAssets).reduce((sum, group) => sum + group.totalValue, 0);

  return (
    <div className="overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
      {/* Grand Total Header */}
      <div className="p-6 border-b bg-muted/20 flex justify-between items-center">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Toplam Portföy Değeri</h3>
          <div className="text-3xl font-bold tracking-tight mt-1">{formatCurrency(grandTotal)}</div>
        </div>
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Layers className="h-5 w-5 text-primary" />
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[30%]">Varlık</TableHead>
            <TableHead className="text-right">Miktar</TableHead>
            <TableHead className="text-right">Ort. Maliyet</TableHead>
            <TableHead className="text-right">Anlık Fiyat</TableHead>
            <TableHead className="text-right">Toplam Değer</TableHead>
            <TableHead className="text-right">K/Z %</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                Henüz yatırımınız bulunmuyor. Portföyünüzü oluşturmaya başlayın.
              </TableCell>
            </TableRow>
          ) : (
            Object.entries(groupedAssets).map(([groupName, group]) => (
              <React.Fragment key={groupName}>
                {/* Group Header */}
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableCell colSpan={6} className="py-3">
                    <div className="flex items-center justify-between font-medium">
                      <span className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-background">{groupName}</Badge>
                        <span className="text-xs text-muted-foreground">({group.items.length} varlık)</span>
                      </span>
                      <span className="text-sm font-bold text-foreground pr-12">
                        {formatCurrency(group.totalValue)}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                {/* Group Items */}
                {group.items.map((asset) => {
                  const currency = asset.currency || 'TRY';
                  const plPercent = asset.profitLossPercent || 0;
                  const isProfit = plPercent >= 0;
                  const plColor = isProfit ? 'text-green-600' : 'text-red-600';

                  return (
                    <TableRow key={asset.id} className="group hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{asset.symbol || asset.assetType?.code}</span>
                          <span className="text-xs text-muted-foreground">{asset.assetType?.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {asset.amount}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCurrency(asset.averageCost, currency)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCurrency(asset.currentPrice || 0, currency)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-sm">
                        {formatCurrency(asset.totalValue || (asset.amount * (asset.currentPrice || 0)), currency)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className={`flex items-center justify-end gap-1 ${plColor} font-medium text-xs`}>
                          {isProfit ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {formatPercent(plPercent)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {onDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => onDelete(asset.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </React.Fragment>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
