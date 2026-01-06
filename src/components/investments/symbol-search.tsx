"use client"

import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from '@/components/ui/popover';
import { Search, Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { searchAssets, SymbolSearchResult } from '@/lib/services/assetService';
import { AssetType } from '@/lib/types';

interface SymbolSearchProps {
    value?: string;
    onSelect: (symbol: string, assetTypeGuess?: string) => void;
    assetTypes: AssetType[];
    disabled?: boolean;
}

export function SymbolSearch({ value, onSelect, assetTypes, disabled }: SymbolSearchProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SymbolSearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    // Simple debounce
    const [debouncedQuery, setDebouncedQuery] = useState(query);
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query), 500);
        return () => clearTimeout(timer);
    }, [query]);

    useEffect(() => {
        async function fetchSymbols() {
            if (debouncedQuery.length < 2) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const data = await searchAssets(debouncedQuery);
                setResults(data);
            } catch (error) {
                console.error("Search failed", error);
            } finally {
                setLoading(false);
            }
        }

        if (open) {
            fetchSymbols();
        }
    }, [debouncedQuery, open]);

    const handleSelect = (result: SymbolSearchResult) => {
        // Apply heuris to guess Asset Type ID logic if we can
        // For now just passing the symbol. Parent will handle.
        onSelect(result.symbol, result.type);
        setOpen(false);
        setQuery("");
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                    disabled={disabled}
                >
                    {value ? value : "Sembol Ara (e.g. THYAO, AAPL)..."}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
                <div className="flex items-center border-b px-3">
                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                    <Input
                        className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
                        placeholder="Ara..."
                        value={query || ""}
                        onChange={(e) => setQuery(e.target.value)}
                        autoFocus
                    />
                </div>
                <div className="max-h-[300px] overflow-y-auto p-1">
                    {loading && (
                        <div className="flex items-center justify-center p-4">
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                    )}
                    {!loading && results.length === 0 && debouncedQuery.length >= 2 && (
                        <p className="p-2 text-sm text-muted-foreground text-center">Sonuç bulunamadı.</p>
                    )}
                    {!loading && results.length === 0 && debouncedQuery.length < 2 && (
                        <p className="p-2 text-sm text-muted-foreground text-center">En az 2 karakter yazın.</p>
                    )}
                    {results.map((result: any) => {
                        // Handle PascalCase from backend if necessary
                        const symbol = result.symbol || result.Symbol;
                        const type = result.type || result.Type;
                        const name = result.name || result.Name;
                        const exchange = result.exchange || result.Exchange;

                        return (
                            <div
                                key={symbol}
                                className={cn(
                                    "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                                    value === symbol && "bg-accent/50"
                                )}
                                onClick={() => {
                                    onSelect(symbol, type);
                                    setOpen(false);
                                    setQuery("");
                                }}
                            >
                                <div className="flex flex-col w-full">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold">{symbol}</span>
                                        <span className="text-xs text-muted-foreground">{type}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                                        <span>{name}</span>
                                        <span>{exchange}</span>
                                    </div>
                                </div>
                                {value === symbol && (
                                    <Check className="ml-auto h-4 w-4 opacity-100" />
                                )}
                            </div>
                        )
                    })}
                </div>
            </PopoverContent>
        </Popover>
    );
}
