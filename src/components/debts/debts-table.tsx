import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, AlertTriangle, CheckCircle, Timer, CreditCard, Building, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserDebt } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface DebtsTableProps {
  debts: UserDebt[];
  onDelete?: (id: number) => void;
}

export function DebtsTable({ debts, onDelete }: DebtsTableProps) {
  const formatCurrency = (value: number, currency: string = 'TRY') =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency,
    }).format(value);

  // Grouping Logic
  const groupedDebts = debts.reduce((acc, debt) => {
    let groupName = "Diğer Borçlar";
    const titleLower = debt.title.toLowerCase();
    const typeLower = debt.assetType?.name?.toLowerCase() || "";

    if (titleLower.includes("kart") || typeLower.includes("kart") || debt.interestRate > 3) { // High interest usually means cards/overdraft
      groupName = "Kredi Kartları";
    } else if (debt.totalInstallments > 1 || titleLower.includes("kredi") || typeLower.includes("kredi")) {
      groupName = "Krediler & Taksitli Borçlar";
    } else {
      groupName = "Bireysel / Diğer";
    }

    if (!acc[groupName]) {
      acc[groupName] = { items: [], totalAmount: 0 };
    }
    acc[groupName].items.push(debt);
    acc[groupName].totalAmount += debt.amount;
    return acc;
  }, {} as Record<string, { items: UserDebt[], totalAmount: number }>);

  const grandTotal = Object.values(groupedDebts).reduce((sum, g) => sum + g.totalAmount, 0);

  // Helper for Urgency
  const getUrgency = (dueDate?: string) => {
    if (!dueDate) return { label: "Belirsiz", color: "bg-gray-100 text-gray-600", icon: <Timer className="w-3 h-3" /> };

    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: "Gecikti", color: "bg-red-100 text-red-700 border-red-200", icon: <AlertTriangle className="w-3 h-3" /> };
    if (diffDays <= 3) return { label: `${diffDays} Gün Kaldı`, color: "bg-amber-100 text-amber-700 border-amber-200", icon: <Timer className="w-3 h-3" /> };
    return { label: new Date(dueDate).toLocaleDateString('tr-TR'), color: "bg-green-50 text-green-700 border-green-200", icon: <CheckCircle className="w-3 h-3" /> };
  };

  const getGroupIcon = (name: string) => {
    if (name.includes("Kart")) return <CreditCard className="w-4 h-4" />;
    if (name.includes("Kredi")) return <Building className="w-4 h-4" />;
    return <User className="w-4 h-4" />;
  };

  return (
    <div className="overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
      {/* Grand Total Header */}
      <div className="p-6 border-b bg-muted/20 flex justify-between items-center">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Toplam Borç Yükü</h3>
          <div className="text-3xl font-bold tracking-tight mt-1 text-foreground">{formatCurrency(grandTotal)}</div>
        </div>
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
          <CreditCard className="h-5 w-5 text-foreground" />
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[30%]">Borç Tanımı</TableHead>
            <TableHead>Durum / Vade</TableHead>
            <TableHead>Ödeme İlerlemesi</TableHead>
            <TableHead className="text-right">Kalan Tutar</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {debts.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                Harika! Hiç borcunuz görünmüyor. 🎉
              </TableCell>
            </TableRow>
          ) : (
            Object.entries(groupedDebts).map(([groupName, group]) => (
              <React.Fragment key={groupName}>
                {/* Group Header */}
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableCell colSpan={5} className="py-3">
                    <div className="flex items-center justify-between font-medium">
                      <span className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-background gap-1 items-center flex px-3 py-1">
                          {getGroupIcon(groupName)}
                          {groupName}
                        </Badge>
                        <span className="text-xs text-muted-foreground">({group.items.length} kalem)</span>
                      </span>
                      <span className="text-sm font-bold text-foreground pr-12">
                        {formatCurrency(group.totalAmount)}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                {group.items.map((debt) => {
                  const urgency = getUrgency(debt.dueDate);

                  // Progress Calculation
                  let progress = 0;
                  let progressLabel = "Tek Çekim";

                  if (debt.totalInstallments > 1) {
                    const paid = debt.totalInstallments - debt.remainingInstallments;
                    progress = (paid / debt.totalInstallments) * 100;
                    progressLabel = `%${Math.round(progress)} Ödendi`;
                  } else if (debt.initialAmount > debt.amount) {
                    progress = ((debt.initialAmount - debt.amount) / debt.initialAmount) * 100;
                    progressLabel = `%${Math.round(progress)} Ödendi`;
                  }

                  return (
                    <TableRow key={debt.id} className="group hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{debt.title}</span>
                          <span className="text-xs text-muted-foreground">{debt.lenderName || debt.assetType?.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${urgency.color}`}>
                          {urgency.icon}
                          {urgency.label}
                        </div>
                      </TableCell>
                      <TableCell className="w-[30%]">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{debt.totalInstallments > 1 ? `${debt.remainingInstallments} taksit kaldı` : "Tek ödeme"}</span>
                            <span>{progressLabel}</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-bold text-sm">
                        {formatCurrency(debt.amount, debt.currencySymbol || 'TRY')}
                      </TableCell>
                      <TableCell>
                        {onDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => onDelete(debt.id)}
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
