'use client';

import React, { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, PlusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAssetTypes } from '@/lib/services/lookupService';
import { createDebt } from '@/lib/services/debtService';
import type { AssetType } from "@/lib/types";

const debtSchema = z.object({
    title: z.string().min(2, "Açıklama zorunludur."),
    lenderName: z.string().optional(),
    amount: z.coerce.number().min(0.01, "Tutar 0'dan büyük olmalıdır."),
    assetTypeId: z.coerce.number({ required_error: "Para birimi seçmelisiniz." }),
    dueDate: z.string().optional(),
    // New Fields
    initialAmount: z.coerce.number().optional(),
    interestRate: z.coerce.number().optional(),
    totalInstallments: z.coerce.number().int().min(1).optional(),
    remainingInstallments: z.coerce.number().int().min(1).optional(),
});

type DebtFormValues = z.infer<typeof debtSchema>;

interface AddDebtFormProps {
    onDebtAdded?: () => void;
}

export function AddDebtForm({ onDebtAdded }: AddDebtFormProps) {
    const { toast } = useToast();
    const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState("nakit");

    const form = useForm<DebtFormValues>({
        resolver: zodResolver(debtSchema),
        defaultValues: {
            title: "",
            lenderName: "",
            amount: undefined,
            assetTypeId: undefined,
            dueDate: "",
            initialAmount: undefined,
            interestRate: undefined,
            totalInstallments: 1,
            remainingInstallments: 1,
        },
    });

    // ... (useEffect same as before)
    useEffect(() => {
        async function loadData() {
            try {
                setIsLoading(true);
                const assetTypesData = await getAssetTypes();
                setAssetTypes(assetTypesData);
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Hata",
                    description: "Veriler yüklenirken bir hata oluştu.",
                });
            } finally {
                setIsLoading(false);
            }
        }
        loadData();
    }, [toast]);

    const getFilteredAssetTypes = () => {
        if (!assetTypes.length) return [];
        const lowerIncludes = (text: string, search: string) => text.toLowerCase().includes(search);

        switch (activeTab) {
            case "nakit":
                return assetTypes.filter(a => a.code === 'TRY' || lowerIncludes(a.name, "lira") || lowerIncludes(a.name, "nakit"));
            case "doviz":
                return assetTypes.filter(a => (lowerIncludes(a.name, "dolar") || lowerIncludes(a.name, "euro") || lowerIncludes(a.name, "usd") || lowerIncludes(a.name, "eur") || lowerIncludes(a.name, "gbp")) && a.code !== 'TRY');
            case "altin":
                return assetTypes.filter(a => lowerIncludes(a.name, "altın") || lowerIncludes(a.name, "gold") || lowerIncludes(a.name, "gram") || a.code.includes("XAU"));
            default:
                return assetTypes;
        }
    };

    const displayAssets = getFilteredAssetTypes().length > 0 ? getFilteredAssetTypes() : assetTypes;

    const onSubmit: SubmitHandler<DebtFormValues> = async (data) => {
        setIsSubmitting(true);
        try {
            // Find currency symbol from assetTypeId
            const selectedAsset = assetTypes.find(a => a.assetTypeId === data.assetTypeId);
            const currencySymbol = selectedAsset?.code || "TRY";

            await createDebt({
                ...data,
                currencySymbol,
                initialAmount: data.initialAmount || data.amount,
                interestRate: data.interestRate || 0,
                totalInstallments: data.totalInstallments || 1,
                remainingInstallments: data.remainingInstallments || 1,
                dueDate: data.dueDate ? data.dueDate : undefined,
                lenderName: data.lenderName || undefined
            });

            toast({
                title: "Başarılı",
                description: "Borç kaydı oluşturuldu.",
            });

            form.reset({
                title: "",
                lenderName: "",
                amount: undefined,
                assetTypeId: undefined,
                dueDate: "",
                initialAmount: undefined,
                interestRate: undefined,
                totalInstallments: 1,
                remainingInstallments: 1,
            });

            if (onDebtAdded) {
                onDebtAdded();
            }

        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Hata",
                description: error.message || "Borç eklenirken hata oluştu.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Borç Ekle</CardTitle>
                <CardDescription>Ödenmesi gereken yeni bir borç veya kredi ekleyin.</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="nakit" value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="nakit">Nakit (TL)</TabsTrigger>
                        <TabsTrigger value="doviz">Döviz Borcu</TabsTrigger>
                        <TabsTrigger value="altin">Altın Borcu</TabsTrigger>
                    </TabsList>
                </Tabs>

                {isLoading ? (
                    <div className="flex justify-center p-4">
                        <Loader2 className="animate-spin h-6 w-6 text-primary" />
                    </div>
                ) : (
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Borç Tanımı</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Örn: Konut Kredisi, Kredi Kartı" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="lenderName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Alacaklı / Kurum</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Örn: Garanti Bankası" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="amount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Güncel Kalan Borç</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.01" placeholder="0.00" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="assetTypeId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Para Birimi</FormLabel>
                                            <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value?.toString()}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seçiniz" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {displayAssets.map((asset) => (
                                                        <SelectItem key={asset.assetTypeId} value={asset.assetTypeId.toString()}>
                                                            {asset.name} ({asset.code})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="dueDate"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Son Ödeme Tarihi</FormLabel>
                                            <FormControl>
                                                <Input type="date" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="border-t border-dashed pt-4 mt-2 bg-muted/30 p-4 rounded-lg">
                                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-muted-foreground">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    Detaylı Kredi / Taksit Bilgileri (Opsiyonel)
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="initialAmount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Başlangıç Tutarı (Opsiyonel)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" placeholder="Ödenen miktarı görmek için girin" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="interestRate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Faiz Oranı (%)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" placeholder="0.00" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="totalInstallments"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Toplam Taksit</FormLabel>
                                                <FormControl>
                                                    <Input type="number" className="h-9" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="remainingInstallments"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Kalan Taksit</FormLabel>
                                                <FormControl>
                                                    <Input type="number" className="h-9" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                )}
                                {isSubmitting ? "Ekleniyor..." : "Borcu Kaydet"}
                            </Button>
                        </form>
                    </Form>
                )}
            </CardContent>
        </Card>
    );
}
