"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

type Wallet = {
    user_id: string
    weekday_credits: number
    weekend_credits: number
    year: number
}

type WalletContextType = {
    wallet: Wallet | null
    loading: boolean
    refreshWallet: () => Promise<void>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: React.ReactNode }) {
    const [wallet, setWallet] = useState<Wallet | null>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    const refreshWallet = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data, error } = await supabase
                .from("wallets")
                .select("*")
                .eq("user_id", user.id)
                .single()

            if (error) {
                // If no wallet found, maybe create one or just ignore
                console.error("Error fetching wallet:", error)
            } else {
                setWallet(data)
            }
        } catch (error) {
            console.error("Error fetching wallet:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        refreshWallet()
    }, [])

    return (
        <WalletContext.Provider value={{ wallet, loading, refreshWallet }}>
            {children}
        </WalletContext.Provider>
    )
}

export function useWallet() {
    const context = useContext(WalletContext)
    if (context === undefined) {
        throw new Error("useWallet must be used within a WalletProvider")
    }
    return context
}
