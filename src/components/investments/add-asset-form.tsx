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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { getAssetTypes } from '@/lib/services/lookupService';
import { createAsset } from '@/lib/services/assetService';
import type { AssetType } from "@/lib/types";
import { SymbolSearch } from './symbol-search';

const assetSchema = z.object({
    amount: z.coerce.number().min(0.000001, "Miktar 0'dan büyük olmalıdır."),
    assetTypeId: z.coerce.number({ required_error: "Varlık Tipi seçmelisiniz." }),
    averageCost: z.coerce.number().min(0, "Maliyet 0'dan küçük olamaz.").default(0),
    symbol: z.string().optional(),
});

type AssetFormValues = z.infer<typeof assetSchema>;

interface AddAssetFormProps {
    onAssetAdded?: () => void;
}

export function AddAssetForm({ onAssetAdded }: AddAssetFormProps) {
    const { toast } = useToast();
    const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<AssetFormValues>({
        resolver: zodResolver(assetSchema),
        defaultValues: {
            amount: undefined,
            assetTypeId: undefined,
            averageCost: undefined,
            symbol: "",
        },
    });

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
                    description: "Varlık tipleri yüklenirken hata oluştu.",
                });
            } finally {
                setIsLoading(false);
            }
        }
        loadData();
    }, [toast]);

    const selectedTypeId = form.watch("assetTypeId");

    useEffect(() => {
        if (!selectedTypeId) return;
        const selectedType = assetTypes.find(a => a.assetTypeId === selectedTypeId);
        if (selectedType && ["TRY", "USD", "EUR", "XAUTRY", "BTC"].includes(selectedType.code)) {
            form.setValue("symbol", selectedType.code);
        } else {
            // Optional: clear symbol if switching to generic type? 
            // form.setValue("symbol", ""); 
            // Better not to clear aggressively in case user is switching back and forth.
        }
    }, [selectedTypeId, assetTypes, form]);

    const handleSymbolSelect = (symbol: string, typeGuess?: string) => {
        form.setValue("symbol", symbol);

        if (!typeGuess || !assetTypes.length) return;

        const guess = typeGuess.toUpperCase();

        // Define mapping strategies: Type from Search -> Keywords to look for in AssetType Name/Code
        const strategies: Record<string, string[]> = {
            'EQUITY': ['HISSE', 'STOCK', 'PAY', 'STK'],
            'ETF': ['FON', 'FUND', 'ETF', 'YATIRIM FONU'],
            'MUTUAL_FUND': ['FON', 'FUND', 'YATIRIM FONU'],
            'CRYPTOCURRENCY': ['KRIPTO', 'CRYPTO', 'COIN', 'BTC'],
            'CRYPTO': ['KRIPTO', 'CRYPTO', 'COIN', 'BTC'],
            'COMMODITY': ['EMTIA', 'ALTIN', 'GOLD', 'METAL', 'XAU', 'GUMUS', 'SILVER'],
            'METAL': ['EMTIA', 'ALTIN', 'GOLD', 'METAL', 'XAU'],
            'FOREX': ['DOVIZ', 'CURRENCY', 'FX', 'NAKIT'],
            'CURRENCY': ['DOVIZ', 'CURRENCY', 'FX', 'NAKIT']
        };

        const keywords = strategies[guess];
        if (!keywords) return;

        // Find the best matching asset type
        const match = assetTypes.find(a => {
            const name = a.name.toUpperCase();
            const code = a.code.toUpperCase();
            return keywords.some(k => name.includes(k) || code === k);
        });

        if (match) {
            form.setValue("assetTypeId", match.assetTypeId);
        }
    };

    const onSubmit: SubmitHandler<AssetFormValues> = async (data) => {
        setIsSubmitting(true);
        try {
            await createAsset(data);
            toast({ title: "Başarılı", description: "Varlık portföye eklendi." });
            form.reset({ amount: undefined, assetTypeId: undefined, averageCost: undefined, symbol: "" });
            if (onAssetAdded) onAssetAdded();
        } catch (error: any) {
            toast({ variant: "destructive", title: "Hata", description: error.message || "Varlık eklenirken hata oluştu." });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Grouping Logic
    // DB Seeds: TRY, USD, EUR, XAUTRY, BTC
    const groupedTypes = {
        "Nakit / Para Birimi": assetTypes.filter(a => ["TRY", "USD", "EUR", "GBP"].includes(a.code) || a.name.includes("Lira") || a.name.includes("Dolar") || a.name.includes("Euro")),
        "Emtia (Altın/Gümüş)": assetTypes.filter(a => ["XAU", "XAUTRY", "GA", "XAG", "SI"].includes(a.code) || a.name.includes("Altın")),
        "Kripto Varlıklar": assetTypes.filter(a => ["BTC", "ETH", "USDT"].includes(a.code) || a.name.includes("Kripto") || a.name.includes("Bitcoin")),
        "Yatırım Araçları (Hisse/Fon)": assetTypes.filter(a => !["TRY", "USD", "EUR", "GBP", "XAU", "XAUTRY", "GA", "XAG", "BTC", "ETH"].includes(a.code) && !a.name.includes("Altın") && !a.name.includes("Lira"))
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Varlık Tanımla</CardTitle>
                <CardDescription>Portföyünüze yeni bir varlık ekleyin.</CardDescription>
            </CardHeader>
            <CardContent>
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
                                    name="assetTypeId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Varlık Grubu / Para Birimi</FormLabel>
                                            <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value?.toString()}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seçiniz" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {Object.entries(groupedTypes).map(([group, types]) => (
                                                        types.length > 0 && (
                                                            <SelectGroup key={group}>
                                                                <SelectLabel>{group}</SelectLabel>
                                                                {types.map((asset) => (
                                                                    <SelectItem key={asset.assetTypeId} value={asset.assetTypeId.toString()}>
                                                                        {asset.name} ({asset.code})
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectGroup>
                                                        )
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="symbol"
                                    render={({ field }) => {
                                        // Auto-determined check
                                        const selectedTypeId = form.watch("assetTypeId");
                                        const selectedType = assetTypes.find(a => a.assetTypeId === selectedTypeId);
                                        // Specific types that define the symbol themselves (e.g. Dollar is USD)
                                        const isSpecific = selectedType && ["TRY", "USD", "EUR", "XAUTRY", "BTC"].includes(selectedType.code);

                                        // Effect to clear/set symbol
                                        // Note: Doing this in render is bad practice, usually better in useEffect. 
                                        // But for simplicity in this replace block, we'll rely on the user or a separate useEffect.
                                        // Actually, let's just disable it if specific.

                                        return (
                                            <FormItem>
                                                <FormLabel>Sembol {isSpecific ? "(Otomatik)" : "(Gerekli)"}</FormLabel>
                                                <FormControl>
                                                    {isSpecific ? (
                                                        <Input value={selectedType?.code} disabled readOnly />
                                                    ) : (
                                                        <SymbolSearch
                                                            value={field.value}
                                                            onSelect={(s, t) => handleSymbolSelect(s, t)}
                                                            assetTypes={assetTypes}
                                                        />
                                                    )}
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )
                                    }}
                                />

                                <FormField
                                    control={form.control}
                                    name="amount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Miktar</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.000001" placeholder="0.00" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="averageCost"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Ortalama Maliyet (Birim)</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.000001" placeholder="0.00" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                )}
                                {isSubmitting ? "Ekleniyor..." : "Varlığı Kaydet"}
                            </Button>
                        </form>
                    </Form>
                )}
            </CardContent>
        </Card>
    );
}
