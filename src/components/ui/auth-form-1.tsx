"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

// --------------------------------
// Types and Enums
// --------------------------------

export enum AuthView {
    SIGN_IN = "sign-in",
    SIGN_UP = "sign-up",
    FORGOT_PASSWORD = "forgot-password",
    RESET_SUCCESS = "reset-success",
}

interface AuthState {
    view: AuthView;
}

interface FormState {
    isLoading: boolean;
    error: string | null;
    showPassword: boolean;
}

// --------------------------------
// Schemas
// --------------------------------

const signInSchema = z.object({
    email: z.string().email("Geçersiz e-posta adresi"),
    password: z.string().min(8, "Şifre en az 8 karakter olmalıdır"),
});

const signUpSchema = z.object({
    name: z.string().min(2, "İsim en az 2 karakter olmalıdır"),
    email: z.string().email("Geçersiz e-posta adresi"),
    password: z.string().min(8, "Şifre en az 8 karakter olmalıdır"),
    terms: z.literal(true, { errorMap: () => ({ message: "Şartları kabul etmelisiniz" }) }),
});

const forgotPasswordSchema = z.object({
    email: z.string().email("Geçersiz e-posta adresi"),
});

type SignInFormValues = z.infer<typeof signInSchema>;
type SignUpFormValues = z.infer<typeof signUpSchema>;
type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

// --------------------------------
// Main Auth Component
// --------------------------------

interface AuthProps extends React.ComponentProps<"div"> {
    initialView?: AuthView;
}

function Auth({ className, initialView = AuthView.SIGN_IN, ...props }: AuthProps) {
    const [state, setState] = React.useState<AuthState>({ view: initialView });

    const setView = React.useCallback((view: AuthView) => {
        setState((prev) => ({ ...prev, view }));
    }, []);




    return (
        <div
            data-slot="auth"
            className={cn("mx-auto w-full max-w-md", className)}
            {...props}
        >
            <div className="relative overflow-hidden rounded-xl border border-border/50 bg-card/80 shadow-xl backdrop-blur-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5" />
                <div className="relative z-10">
                    <AnimatePresence mode="wait">
                        {state.view === AuthView.SIGN_IN && (
                            <AuthSignIn
                                key="sign-in"
                                onForgotPassword={() => setView(AuthView.FORGOT_PASSWORD)}
                                onSignUp={() => setView(AuthView.SIGN_UP)}
                            />
                        )}
                        {state.view === AuthView.SIGN_UP && (
                            <AuthSignUp
                                key="sign-up"
                                onSignIn={() => setView(AuthView.SIGN_IN)}
                            />
                        )}
                        {state.view === AuthView.FORGOT_PASSWORD && (
                            <AuthForgotPassword
                                key="forgot-password"
                                onSignIn={() => setView(AuthView.SIGN_IN)}
                                onSuccess={() => setView(AuthView.RESET_SUCCESS)}
                            />
                        )}
                        {state.view === AuthView.RESET_SUCCESS && (
                            <AuthResetSuccess
                                key="reset-success"
                                onSignIn={() => setView(AuthView.SIGN_IN)}
                            />
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

// --------------------------------
// Shared Components
// --------------------------------

interface AuthFormProps<T> {
    onSubmit: (data: T) => Promise<void>;
    children: React.ReactNode;
    className?: string;
}

function AuthForm<T>({ onSubmit, children, className }: AuthFormProps<T>) {
    return (
        <form
            onSubmit={onSubmit}
            data-slot="auth-form"
            className={cn("space-y-6", className)}
        >
            {children}
        </form>
    );
}

interface AuthErrorProps {
    message: string | null;
}

function AuthError({ message }: AuthErrorProps) {
    if (!message) return null;
    return (
        <div
            data-slot="auth-error"
            className="mb-6 animate-in rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive"
        >
            {message}
        </div>
    );
}

interface AuthSocialButtonsProps {
    isLoading: boolean;
}

function AuthSocialButtons({ isLoading }: AuthSocialButtonsProps) {
    return (
        <div data-slot="auth-social-buttons" className="w-full mt-6">
            <Button
                variant="outline"
                className="w-full h-12 bg-background/50 border-border/50"
                disabled={isLoading}
            >
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                    />
                    <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                    />
                    <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                    />
                    <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                    />
                    <path d="M1 1h22v22H1z" fill="none" />
                </svg>
                Google
            </Button>
        </div>
    );
}

interface AuthSeparatorProps {
    text?: string;
}

function AuthSeparator({ text = "Veya şununla devam edin:" }: AuthSeparatorProps) {
    return (
        <div data-slot="auth-separator" className="relative mt-6">
            <div className="absolute inset-0 flex items-center">
                <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">{text}</span>
            </div>
        </div>
    );
}

// --------------------------------
// Sign In Component
// --------------------------------

interface AuthSignInProps {
    onForgotPassword: () => void;
    onSignUp: () => void;
}

function AuthSignIn({ onForgotPassword, onSignUp }: AuthSignInProps) {
    const [formState, setFormState] = React.useState<FormState>({
        isLoading: false,
        error: null,
        showPassword: false,
    });

    const { register, handleSubmit, formState: { errors } } = useForm<SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: { email: "", password: "" },
    });


    const onSubmit = async (data: SignInFormValues) => {
        setFormState((prev) => ({ ...prev, isLoading: true, error: null }));

        // Adım 1\'de tanımladığımız URL\'i al
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

        try {
            // Backend API\'sine fetch isteği yap (Adım 3\'te eklediğimiz yeni endpoint\'e)
            const response = await fetch(`${apiBaseUrl}/api/Auth/login-email`, {
                method: \'POST\',
                headers: {
                    \'Content-Type\': \'application/json\',
                },
                body: JSON.stringify({
                    email: data.email,
                    password: data.password,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                // Backend\'den gelen hata mesajını göster (result.error veya result.message)
                setFormState((prev) => ({ ...prev, error: result.error || result.message || "Bilinmeyen bir hata oluştu" }));
            } else {
                // Başarılı giriş
                console.log("Giriş başarılı:", result);
                if (result.token) {
                    // Token\'ı localStorage\'a kaydet ve kullanıcıyı dashboard\'a yönlendir
                    localStorage.setItem(\'authToken\', result.token);
                    window.location.href = \'/dashboard\'; // Dashboard\'a yönlendir
                } else if (result.requiresOtp) {
                    // OTP gerekiyorsa kullanıcıyı bilgilendir
                    alert(result.message);
                    // Burada OTP giriş ekranına yönlendirme yapabilirsin
                }
            }
        } catch (err) {
            setFormState((prev) => ({ ...prev, error: "Sunucuya bağlanılamadı. Lütfen tekrar deneyin." }));
        } finally {
            setFormState((prev) => ({ ...prev, isLoading: false }));
        }
    };

    return (
        <motion.div
            data-slot="auth-sign-in"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="p-8"
        >
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-semibold text-foreground">Tekrar hoş geldiniz</h1>
                <p className="mt-2 text-sm text-muted-foreground">Hesabınıza giriş yapın</p>
            </div>

            <AuthError message={formState.error} />

            <AuthForm<SignInFormValues> onSubmit={handleSubmit(onSubmit)}>\
                <div className="space-y-2">
                    <Label htmlFor="email">E-posta</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="isim@example.com"
                        autoComplete="email"
                        disabled={formState.isLoading}
                        className={cn(errors.email && "border-destructive")}
                        {...register("email")}
                    />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">Şifre</Label>
                        <Button
                            type="button"
                            variant="link"
                            className="h-auto p-0 text-xs"
                            onClick={onForgotPassword}
                            disabled={formState.isLoading}
                        >
                            Şifrenizi mi unuttunuz?
                        </Button>
                    </div>
                    <div className="relative">
                        <Input
                            id="password"
                            type={formState.showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            autoComplete="current-password"
                            disabled={formState.isLoading}
                            className={cn(errors.password && "border-destructive")}
                            {...register("password")}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full"
                            onClick={() =>
                                setFormState((prev) => ({ ...prev, showPassword: !prev.showPassword }))
                            }
                            disabled={formState.isLoading}
                        >
                            {formState.showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                    {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={formState.isLoading}>
                    {formState.isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Giriş yapılıyor...
                        </>
                    ) : (
                        "Giriş yap"
                    )}
                </Button>
            </AuthForm>

            <AuthSeparator />
            <AuthSocialButtons isLoading={formState.isLoading} />

            <p className="mt-8 text-center text-sm text-muted-foreground">
                Hesabınız yok mu?{" "}
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm"
                    onClick={onSignUp}
                    disabled={formState.isLoading}
                >
                    Kayıt ol
                </Button>
            </p>
        </motion.div>
    );
}

// --------------------------------
// Sign Up Component
// --------------------------------

interface AuthSignUpProps {
    onSignIn: () => void;
}

function AuthSignUp({ onSignIn }: AuthSignUpProps) {
    const [formState, setFormState] = React.useState<FormState>({
        isLoading: false,
        error: null,
        showPassword: false,
    });

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<SignUpFormValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: { name: "", email: "", password: "", terms: false },
    });

    const terms = watch("terms");

// eternalhittman/cuzdan360frontend/EternalHittMan-cuzdan360frontend-5b8e7809eb927e952bf260a048ed11a2baa2eaba/src/components/ui/auth-form-1.tsx

    const onSubmit = async (data: SignUpFormValues) => {
        setFormState((prev) => ({ ...prev, isLoading: true, error: null }));

        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

        try {
            // Sahte beklemeyi kaldır
            // await new Promise((resolve) => setTimeout(resolve, 1500)); 

            const response = await fetch(`${apiBaseUrl}/api/Auth/register`, {
                method: \'POST\',
                headers: {
                    \'Content-Type\': \'application/json\',
                },
                body: JSON.stringify({
                    // Backend modeli \'Username\' bekliyor, \'name\' değil
                    username: data.name,
                    email: data.email,
                    password: data.password,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                // Backend\'den gelen hata mesajını göster (result.error veya result.message)
                setFormState((prev) => ({ ...prev, error: result.error || result.message || "Kayıt sırasında bir hata oluştu" }));
            } else {
                // Başarılı kayıt
                alert(result.message || \'Kayıt başarılı! Lütfen e-posta adresinize gönderilen doğrulama linkine tıklayın.\');
                onSignIn(); // Kullanıcıyı giriş ekranına yönlendir
            }
        } catch (err) {
            setFormState((prev) => ({ ...prev, error: "Sunucuya bağlanılamadı. Lütfen tekrar deneyin." }));
        } finally {
            setFormState((prev) => ({ ...prev, isLoading: false }));
        }
    };
    return (
        <motion.div
            data-slot="auth-sign-up"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="p-8"
        >
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-semibold text-foreground">Kayıt Ol</h1>
                <p className="mt-2 text-sm text-muted-foreground">Yeni bir hesap oluşturun</p>
            </div>

            <AuthError message={formState.error} />

            <AuthForm<SignUpFormValues> onSubmit={handleSubmit(onSubmit)}>\
                <div className="space-y-2">
                    <Label htmlFor="name">İsim</Label>
                    <Input
                        id="name"
                        type="text"
                        placeholder="John Doe"
                        autoComplete="name"
                        disabled={formState.isLoading}
                        className={cn(errors.name && "border-destructive")}
                        {...register("name")}
                    />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">E-posta</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="isim@example.com"
                        autoComplete="email"
                        disabled={formState.isLoading}
                        className={cn(errors.email && "border-destructive")}
                        {...register("email")}
                    />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Şifre</Label>
                    <div className="relative">
                        <Input
                            id="password"
                            type={formState.showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            autoComplete="new-password"
                            disabled={formState.isLoading}
                            className={cn(errors.password && "border-destructive")}
                            {...register("password")}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full"
                            onClick={() =>
                                setFormState((prev) => ({ ...prev, showPassword: !prev.showPassword }))
                            }
                            disabled={formState.isLoading}
                        >
                            {formState.showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                    {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>

                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="terms"
                        checked={terms}
                        onCheckedChange={(checked) => setValue("terms", checked === true)}
                        disabled={formState.isLoading}
                    />
                    <div className="space-y-1">
                        <Label htmlFor="terms" className="text-sm">
                            Şartları kabul ediyorum
                        </Label>
                        <p className="text-xs text-muted-foreground">
                            Kaydolarak,{" "}
                            <Button variant="link" className="h-auto p-0 text-xs">
                                Şartlarımızı
                            </Button>{" "}
                            ve{" "}
                            <Button variant="link" className="h-auto p-0 text-xs">
                                Gizlilik Politikamızı
                            </Button>
                            kabul etmiş olursunuz.
                        </p>
                    </div>
                </div>
                {errors.terms && <p className="text-xs text-destructive">{errors.terms.message}</p>}

                <Button type="submit" className="w-full" disabled={formState.isLoading}>
                    {formState.isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Kayıt olunuyor...
                        </>
                    ) : (
                        "Kayıt ol"
                    )}
                </Button>
            </AuthForm>

            <AuthSeparator />
            <AuthSocialButtons isLoading={formState.isLoading} />

            <p className="mt-8 text-center text-sm text-muted-foreground">
                Zaten bir hesabınız var mı?{" "}
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm"
                    onClick={onSignIn}
                    disabled={formState.isLoading}
                >
                    Giriş yap
                </Button>
            </p>
        </motion.div>
    );
}

// --------------------------------
// Forgot Password Component
// --------------------------------

interface AuthForgotPasswordProps {
    onSignIn: () => void;
    onSuccess: () => void;
}

function AuthForgotPassword({ onSignIn, onSuccess }: AuthForgotPasswordProps) {
    const [formState, setFormState] = React.useState<FormState>({
        isLoading: false,
        error: null,
        showPassword: false,
    });

    const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    });

    const onSubmit = async (data: ForgotPasswordFormValues) => {
        setFormState((prev) => ({ ...prev, isLoading: true, error: null }));
        try {
            await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate API call
            onSuccess();
        } catch {
            setFormState((prev) => ({ ...prev, error: "Beklenmeyen bir hata oluştu" }));
        } finally {
            setFormState((prev) => ({ ...prev, isLoading: false }));
        }
    };

    return (
        <motion.div
            data-slot="auth-forgot-password"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="p-8"
        >
            <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-4"
                onClick={onSignIn}
                disabled={formState.isLoading}
            >
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Geri</span>
            </Button>

            <div className="mb-8 text-center">
                <h1 className="text-3xl font-semibold text-foreground">Şifreyi sıfırla</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Sıfırlama bağlantısı almak için e-postanızı girin
                </p>
            </div>

            <AuthError message={formState.error} />

            <AuthForm<ForgotPasswordFormValues> onSubmit={handleSubmit(onSubmit)}>\
                <div className="space-y-2">
                    <Label htmlFor="email">E-posta</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="isim@example.com"
                        autoComplete="email"
                        disabled={formState.isLoading}
                        className={cn(errors.email && "border-destructive")}
                        {...register("email")}
                    />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={formState.isLoading}>
                    {formState.isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Gönderiliyor...
                        </>
                    ) : (
                        "Sıfırlama bağlantısı gönder"
                    )}
                </Button>
            </AuthForm>

            <p className="mt-8 text-center text-sm text-muted-foreground">
                Şifrenizi hatırlıyor musunuz?{" "}
                <Button
                    variant="link"
                    className="h-auto p-0 text-sm"
                    onClick={onSignIn}
                    disabled={formState.isLoading}
                >
                    Giriş yap
                </Button>
            </p>
        </motion.div>
    );
}

// --------------------------------
// Reset Success Component
// --------------------------------

interface AuthResetSuccessProps {
    onSignIn: () => void;
}

function AuthResetSuccess({ onSignIn }: AuthResetSuccessProps) {
    return (
        <motion.div
            data-slot="auth-reset-success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex flex-col items-center p-8 text-center"
        >
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <MailCheck className="h-8 w-8 text-primary" />
            </div>

            <h1 className="text-2xl font-semibold text-foreground">E-postanızı kontrol edin</h1>
            <p className="mt-2 text-sm text-muted-foreground">
                E-postanıza bir şifre sıfırlama bağlantısı gönderdik.
            </p>

            <Button
                variant="outline"
                className="mt-6 w-full max-w-xs"
                onClick={onSignIn}
            >
                Giriş yapmaya geri dön
            </Button>

            <p className="mt-6 text-xs text-muted-foreground">
                E-posta almadınız mı? Spam\'ı kontrol edin veya{" "}
                <Button variant="link" className="h-auto p-0 text-xs">
                    başka bir e-posta deneyin
                </Button>
            </p>
        </motion.div>
    );
}

// --------------------------------
// Exports
// --------------------------------

export {
    Auth,
    AuthSignIn,
    AuthSignUp,
    AuthForgotPassword,
    AuthResetSuccess,
    AuthForm,
    AuthError,
    AuthSocialButtons,
    AuthSeparator,
};
