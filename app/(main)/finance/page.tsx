"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, CreditCard, DollarSign, Calendar, Trash2, Globe, Laptop, Smartphone } from "lucide-react"
import { useForm } from "react-hook-form"
import { format, addMonths, addYears, addWeeks } from "date-fns"
import { cn } from "@/lib/utils"

export default function FinancePage() {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const queryClient = useQueryClient()

    const { data: subscriptions, isLoading } = useQuery({
        queryKey: ['subscriptions'],
        queryFn: async () => {
            const res = await fetch('/api/finance/subscriptions')
            if (!res.ok) throw new Error('Failed to fetch')
            return res.json()
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/finance/subscriptions/${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed to delete')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
        }
    })

    // Calculate totals
    const totalMonthly = subscriptions?.reduce((acc: number, sub: any) => {
        if (!sub.active) return acc
        let cost = parseFloat(sub.cost)
        if (sub.billing_cycle === 'yearly') cost /= 12
        if (sub.billing_cycle === 'weekly') cost *= 4.33
        return acc + cost
    }, 0) || 0

    return (
        <div className="space-y-6 pb-24">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Finance Tracker</h1>
                    <p className="text-muted-foreground">Manage subscriptions & recurring payments</p>
                </div>
                <Button onClick={() => setIsAddOpen(true)} variant="primary">
                    <Plus className="mr-2 h-4 w-4" /> Add Subscription
                </Button>
            </div>

            {/* Summary Card */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-gradient-to-br from-emerald-900/40 to-black border-emerald-500/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-500/20 rounded-full text-emerald-400">
                                <DollarSign className="h-8 w-8" />
                            </div>
                            <div>
                                <p className="text-sm text-emerald-200/60 font-medium">Monthly Cost</p>
                                <h2 className="text-3xl font-bold text-white">${totalMonthly.toFixed(2)}</h2>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-900/40 to-black border-blue-500/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-500/20 rounded-full text-blue-400">
                                <Calendar className="h-8 w-8" />
                            </div>
                            <div>
                                <p className="text-sm text-blue-200/60 font-medium">Active Subscriptions</p>
                                <h2 className="text-3xl font-bold text-white">{subscriptions?.filter((s: any) => s.active).length || 0}</h2>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading...</div>
            ) : subscriptions?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-white/5 rounded-2xl border border-white/5">
                    <p>No subscriptions found.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold px-1">Your Subscriptions</h3>
                    <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
                        {subscriptions.map((sub: any) => (
                            <SubscriptionCard
                                key={sub.id}
                                sub={sub}
                                onDelete={() => deleteMutation.mutate(sub.id)}
                            />
                        ))}
                    </div>
                </div>
            )}

            <AddSubscriptionDialog open={isAddOpen} setOpen={setIsAddOpen} />
        </div>
    )
}

// Add this constant at the top level or inside the component
const PRESET_SUBSCRIPTIONS = [
    // Entertainment
    { name: "Netflix", domain: "netflix.com", category: "entertainment", defaultCost: "15.49" },
    { name: "Spotify", domain: "spotify.com", category: "entertainment", defaultCost: "11.99" },
    { name: "YouTube Premium", domain: "youtube.com", category: "entertainment", defaultCost: "13.99" },
    { name: "Disney+", domain: "disneyplus.com", category: "entertainment", defaultCost: "13.99" },
    { name: "Amazon Prime", domain: "amazon.com", category: "entertainment", defaultCost: "14.99" },
    { name: "Hulu", domain: "hulu.com", category: "entertainment", defaultCost: "17.99" },
    { name: "Apple Music", domain: "apple.com", category: "entertainment", defaultCost: "10.99" },
    { name: "HBO Max", domain: "max.com", category: "entertainment", defaultCost: "15.99" },
    { name: "Apple TV+", domain: "apple.com", category: "entertainment", defaultCost: "9.99" },
    { name: "Peacock", domain: "peacocktv.com", category: "entertainment", defaultCost: "5.99" },
    { name: "Paramount+", domain: "paramountplus.com", category: "entertainment", defaultCost: "5.99" },
    { name: "Twitch", domain: "twitch.tv", category: "entertainment", defaultCost: "4.99" },
    { name: "Audible", domain: "audible.com", category: "entertainment", defaultCost: "14.95" },
    { name: "X Premium", domain: "twitter.com", category: "entertainment", defaultCost: "8.00" },
    { name: "PlayStation Plus", domain: "playstation.com", category: "entertainment", defaultCost: "9.99" },
    { name: "Xbox Game Pass", domain: "xbox.com", category: "entertainment", defaultCost: "16.99" },
    { name: "Nintendo Switch Online", domain: "nintendo.com", category: "entertainment", defaultCost: "3.99" },

    // Software
    { name: "ChatGPT Plus", domain: "openai.com", category: "software", defaultCost: "20.00" },
    { name: "GitHub Copilot", domain: "github.com", category: "software", defaultCost: "10.00" },
    { name: "Adobe Creative Cloud", domain: "adobe.com", category: "software", defaultCost: "59.99" },
    { name: "Claude Pro", domain: "anthropic.com", category: "software", defaultCost: "20.00" },
    { name: "Midjourney", domain: "midjourney.com", category: "software", defaultCost: "10.00" },
    { name: "Dropbox", domain: "dropbox.com", category: "software", defaultCost: "11.99" },
    { name: "Microsoft 365", domain: "office.com", category: "software", defaultCost: "6.99" },
    { name: "Canva Pro", domain: "canva.com", category: "software", defaultCost: "12.99" },
    { name: "Figma", domain: "figma.com", category: "software", defaultCost: "12.00" },
    { name: "Webflow", domain: "webflow.com", category: "software", defaultCost: "14.00" },
    { name: "Vercel", domain: "vercel.com", category: "software", defaultCost: "20.00" },
    { name: "Notion", domain: "notion.so", category: "software", defaultCost: "8.00" },
    { name: "Slack", domain: "slack.com", category: "software", defaultCost: "7.25" },
    { name: "Zoom", domain: "zoom.us", category: "software", defaultCost: "15.99" },

    // Utilities
    { name: "Google One", domain: "google.com", category: "utilities", defaultCost: "1.99" },
    { name: "iCloud+", domain: "apple.com", category: "utilities", defaultCost: "0.99" },
    { name: "1Password", domain: "1password.com", category: "utilities", defaultCost: "2.99" },
    { name: "LastPass", domain: "lastpass.com", category: "utilities", defaultCost: "3.00" },
    { name: "NordVPN", domain: "nordvpn.com", category: "utilities", defaultCost: "11.95" },

    // Other
    { name: "Peloton", domain: "onepeloton.com", category: "other", defaultCost: "12.99" },
    { name: "Strava", domain: "strava.com", category: "other", defaultCost: "11.99" },
    { name: "Duolingo", domain: "duolingo.com", category: "other", defaultCost: "6.99" },
    { name: "Amazon Prime (Annual)", domain: "amazon.com", category: "utilities", defaultCost: "139.00" },
]

function SubscriptionCard({ sub, onDelete }: any) {
    const [imgError, setImgError] = useState(false)
    const [useFallbackApi, setUseFallbackApi] = useState(false)

    const cycleMap: any = {
        monthly: '/mo',
        yearly: '/yr',
        weekly: '/wk'
    }

    const serviceDomains: Record<string, string> = {
        netflix: "netflix.com",
        spotify: "spotify.com",
        hulu: "hulu.com",
        "prime video": "primevideo.com",
        amazon: "amazon.com",
        disney: "disneyplus.com",
        "disney+": "disneyplus.com",
        apple: "apple.com",
        icloud: "apple.com",
        dropbox: "dropbox.com",
        google: "google.com",
        youtube: "youtube.com",
        "youtube premium": "youtube.com",
        slack: "slack.com",
        zoom: "zoom.us",
        notion: "notion.so",
        figma: "figma.com",
        adobe: "adobe.com",
        github: "github.com",
        vercel: "vercel.com",
        aws: "aws.amazon.com",
        chatgpt: "openai.com",
        openai: "openai.com",
        steam: "steampowered.com",
        playstation: "playstation.com",
        xbox: "xbox.com",
        audible: "audible.com",
        nytimes: "nytimes.com",
        patreon: "patreon.com",
        twitter: "twitter.com",
        x: "twitter.com",
        linkedin: "linkedin.com",
        tinder: "tinder.com",
        midjourney: "midjourney.com",
        anthropic: "anthropic.com",
        claude: "anthropic.com",
        nintendo: "nintendo.com",
    }

    const lowerName = sub.name.toLowerCase().trim()
    let domain = serviceDomains[lowerName]

    // Simple heuristic: if name looks like a domain, use it
    if (!domain && lowerName.includes('.')) {
        domain = lowerName
    }

    // Heuristic: Check if name is contained in keys (e.g. "Google Drive" -> "google")
    if (!domain) {
        const key = Object.keys(serviceDomains).find(k => lowerName.includes(k))
        if (key) domain = serviceDomains[key]
    }

    const iconMap: any = {
        entertainment: Smartphone,
        software: Laptop,
        utilities: Globe,
        other: CreditCard
    }
    const Icon = iconMap[sub.category] || CreditCard

    const showLogo = domain && !imgError
    // First try Clearbit, if that fails (onError), try Google Facivon, if that fails, show generic Icon.
    // Actually, handling two levels of fallback is tricky in one go.
    // Let's allow one toggle.
    const logoUrl = useFallbackApi
        ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
        : `https://logo.clearbit.com/${domain}?size=80`

    return (
        <Card className="group transition-all hover:bg-white/5 border border-white/10 shadow-sm hover:shadow-md">
            <CardContent className="p-6 flex items-center gap-6">
                {/* Logo Section */}
                <div className={cn("shrink-0 rounded-2xl overflow-hidden flex items-center justify-center transition-all bg-white shadow-sm", showLogo ? "w-12 h-12" : "p-3 bg-white/5 text-muted-foreground w-12 h-12 !bg-transparent")}>
                    {showLogo ? (
                        <img
                            src={logoUrl}
                            alt={sub.name}
                            className="w-full h-full object-contain p-1"
                            onError={() => {
                                if (!useFallbackApi) {
                                    setUseFallbackApi(true)
                                } else {
                                    setImgError(true)
                                }
                            }}
                        />
                    ) : (
                        <Icon className="h-6 w-6" />
                    )}
                </div>

                {/* Info Section */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h4 className="font-bold text-lg truncate leading-tight">{sub.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                        <span className="capitalize">{sub.category}</span>
                    </div>
                </div>

                {/* Cost Section */}
                <div className="text-right shrink-0">
                    <div className="font-bold text-2xl tracking-tight">${parseFloat(sub.cost).toFixed(2)}</div>
                </div>

                {/* Actions Section */}
                <Button
                    size="icon"
                    variant="ghost"
                    className="h-10 w-10 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 -mr-2 opacity-0 group-hover:opacity-100 transition-all"
                    onClick={(e) => {
                        e.stopPropagation()
                        if (confirm("Stop tracking this subscription?")) onDelete()
                    }}
                >
                    <Trash2 className="h-5 w-5" />
                </Button>
            </CardContent>
        </Card>
    )
}

function AddSubscriptionDialog({ open, setOpen }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset, setValue, watch } = useForm()
    const [mode, setMode] = useState<'preset' | 'custom'>('preset')

    // Watch name to set cost/category logic if we wanted,
    // but better to just set them when a preset is clicked.

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            // Calculate next payment date roughly if not provided?
            // For now, let's just default to today + cycle if we wanted, but API handles defaults.
            const res = await fetch('/api/finance/subscriptions', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
            setOpen(false)
            reset()
            setMode('preset')
        }
    })

    const onPresetChange = (e: any) => {
        const val = e.target.value
        if (val === 'custom') {
            setMode('custom')
            setValue('name', '')
            setValue('cost', '')
            setValue('category', 'other')
            return
        }

        const preset = PRESET_SUBSCRIPTIONS.find(p => p.name === val)
        if (preset) {
            setValue('name', preset.name)
            setValue('category', preset.category)
            if (preset.defaultCost) setValue('cost', preset.defaultCost)
        }
    }

    const onSubmit = (data: any) => {
        mutation.mutate(data)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Subscription</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">

                    <div className="space-y-2">
                        <Label>Service</Label>
                        {mode === 'preset' ? (
                            <select
                                onChange={onPresetChange}
                                defaultValue=""
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="" disabled>Select a service...</option>
                                {Object.entries(
                                    PRESET_SUBSCRIPTIONS.reduce((acc: any, curr) => {
                                        const cat = curr.category
                                        if (!acc[cat]) acc[cat] = []
                                        acc[cat].push(curr)
                                        return acc
                                    }, {})
                                ).map(([category, items]: [string, any]) => (
                                    <optgroup key={category} label={category.charAt(0).toUpperCase() + category.slice(1)}>
                                        {(items as any[])
                                            .sort((a: any, b: any) => a.name.localeCompare(b.name))
                                            .map((p: any) => (
                                                <option key={p.name} value={p.name}>{p.name}</option>
                                            ))
                                        }
                                    </optgroup>
                                ))}
                                <option value="custom">Other (Custom)</option>
                            </select>
                        ) : (
                            <div className="flex gap-2">
                                <Input {...register("name", { required: true })} placeholder="Subscription Name" autoFocus />
                                <Button type="button" variant="ghost" onClick={() => setMode('preset')} className="shrink-0">
                                    List
                                </Button>
                            </div>
                        )}
                        {/* Hidden input for name when in preset mode, essentially managed via setValue but need to register if 'custom' wasn't active.
                            Actually, 'register' works even if hidden if we don't unmount the input?
                            Let's just use the 'name' field state.
                            If mode is preset, we read the value set by onPresetChange.
                            We need to ensure 'name' is registered.
                        */}
                        <input type="hidden" {...register("name", { required: true })} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Cost</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                                <Input type="number" step="0.01" className="pl-7" {...register("cost", { required: true })} placeholder="0.00" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Cycle</Label>
                            <select
                                {...register("billing_cycle")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                                <option value="weekly">Weekly</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <select
                                {...register("category")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="entertainment">Entertainment</option>
                                <option value="software">Software</option>
                                <option value="utilities">Utilities</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label>First Bill Date</Label>
                            <Input type="date" {...register("start_date")} defaultValue={new Date().toISOString().split('T')[0]} />
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={mutation.isPending}>
                        Track Subscription
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
