"use client";

import { Auth, AuthView } from "@/components/ui/auth-form-1";
import { Particles } from "@/components/ui/particles";

export default function ForgotPasswordPage() {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center">
            <Particles
                className="absolute inset-0 -z-10"
                quantity={500}
                ease={70}
                size={0.05}
                staticity={40}
                color={"#ffffff"}
            />
            <Auth initialView={AuthView.FORGOT_PASSWORD} />
        </div>
    );
}
