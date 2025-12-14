"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/bespoke/Button"
import { Input } from "@/components/bespoke/Input"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/bespoke/Card"
import { Label } from "@/components/bespoke/Label"
import Link from "next/link"
import { motion } from "framer-motion"

export default function RegisterPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const supabase = createClient()

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else {
            setSuccess(true)
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="flex items-center justify-center min-h-screen p-4 overflow-hidden relative">
                <div className="absolute inset-0 bg-background z-0" />
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                    <div className="absolute top-[20%] right-[20%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[100px] animate-pulse-slow" />
                </div>
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="z-10 w-full max-w-md"
                >
                    <Card className="w-full backdrop-blur-3xl bg-black/40 border-white/10 shadow-2xl">
                        <CardHeader className="text-center pb-2">
                            <div className="mx-auto w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 text-primary">
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                            </div>
                            <CardTitle className="text-3xl text-glow">Check your email</CardTitle>
                            <CardDescription className="text-lg mt-2">
                                We've sent a magic link to <strong className="text-primary">{email}</strong>.
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="justify-center pt-6">
                            <Link href="/login">
                                <Button variant="glass" className="w-full">Back to Login</Button>
                            </Link>
                        </CardFooter>
                    </Card>
                </motion.div>
            </div>
        )
    }

    return (
        <div className="flex items-center justify-center min-h-screen p-4 overflow-hidden relative">
            <div className="absolute inset-0 bg-background z-0" />
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[140px] mix-blend-screen" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-secondary/10 rounded-full blur-[140px] mix-blend-screen" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="z-10 w-full max-w-md"
            >
                <Card className="w-full backdrop-blur-3xl bg-black/40 border-white/10 shadow-2xl">
                    <CardHeader className="space-y-1 text-center">
                        <CardTitle className="text-3xl bg-clip-text text-transparent bg-gradient-to-br from-white via-white/80 to-white/50 pb-1">Create Account</CardTitle>
                        <CardDescription className="text-base text-muted-foreground">
                            Join Liframes today
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleRegister}>
                        <CardContent className="space-y-6">
                            {error && (
                                <div className="bg-destructive/20 border border-destructive/50 text-destructive-foreground text-sm p-3 rounded-xl flex items-center gap-2">
                                    {error}
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="ml-1">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="h-12"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password" className="ml-1">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="h-12"
                                />
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col space-y-4 pt-2">
                            <Button className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20" type="submit" isLoading={loading} variant="primary">
                                Create Account
                            </Button>
                            <div className="text-sm text-center text-muted-foreground/80">
                                Already have an account?{" "}
                                <Link href="/login" className="font-medium text-primary hover:text-primary/80 hover:underline transition-all">
                                    Sign in
                                </Link>
                            </div>
                        </CardFooter>
                    </form>
                </Card>
            </motion.div>
        </div>
    )
}
