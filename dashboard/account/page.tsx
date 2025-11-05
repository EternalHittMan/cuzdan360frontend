
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { User, Shield, Bell, Paintbrush } from 'lucide-react';
import { BackgroundGradient } from "@/components/ui/background-gradient";

const settingsOptions = [
  {
    title: "Profil Bilgileri",
    description: "Kişisel bilgilerinizi ve profil resminizi güncelleyin.",
    icon: <User className="w-6 h-6 text-primary" />,
    action: () => console.log("Profil Bilgileri tıklandı"),
  },
  {
    title: "Güvenlik Ayarları",
    description: "Parolanızı değiştirin ve iki faktörlü kimlik doğrulamayı yönetin.",
    icon: <Shield className="w-6 h-6 text-primary" />,
    action: () => console.log("Güvenlik Ayarları tıklandı"),
  },
  {
    title: "Bildirim Tercihleri",
    description: "Hangi konularda bildirim almak istediğinizi seçin.",
    icon: <Bell className="w-6 h-6 text-primary" />,
    action: () => console.log("Bildirim Tercihleri tıklandı"),
  },
  {
    title: "Görünüm ve Tema",
    description: "Uygulama temasını (koyu/açık) ve renk paletini özelleştirin.",
    icon: <Paintbrush className="w-6 h-6 text-primary" />,
    action: () => console.log("Görünüm ve Tema tıklandı"),
  },
];


export default function AccountPage() {

  return (
    <>
      <PageHeader title="Hesap Ayarları" />
      <main className="p-4 md:p-6">
        <div className="grid grid-cols-1 gap-6 max-w-2xl mx-auto">
          {settingsOptions.map((option) => (
            <BackgroundGradient key={option.title} className="rounded-lg" animate={false}>
              <Card 
                  className="cursor-pointer h-full"
                  onClick={option.action}
                >
                <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                  <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10">
                    {option.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle>{option.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {option.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </BackgroundGradient>
          ))}
        </div>
      </main>
    </>
  );
}
