"use client"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export default function LoginPage() {
    const [loading, setLoading] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    const handleLogin = async (provider: 'google') => {
        setLoading(true)
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: `${location.origin}/auth/callback`,
                },
            })
            if (error) throw error
        } catch (error) {
            console.error(error)
            toast.error("Error logging in")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex h-screen w-full items-center justify-center bg-muted/40">
            <div className="mx-auto grid w-[350px] gap-6">
                <div className="grid gap-2 text-center">
                    <h1 className="text-3xl font-bold font-heading text-primary">Vanatvam</h1>
                    <p className="text-balance text-muted-foreground">
                        Login to access your Owner Portal
                    </p>
                </div>
                <div className="grid gap-4">
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleLogin('google')}
                        disabled={loading}
                    >
                        {loading ? "Connecting..." : "Login with Google"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
