"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Activity, BarChart2, Users, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

export function BottomNav() {
    const pathname = usePathname()

    const items = [
        { href: "/", label: "Home", icon: Home },
        { href: "/track", label: "Track", icon: Activity },
        { href: "/analytics", label: "Analytics", icon: BarChart2 },
        { href: "/people", label: "People", icon: Users },
        { href: "/settings", label: "Settings", icon: Settings },
    ]

    return (
        <nav className="fixed bottom-4 left-4 right-4 z-50 bg-white/10 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-2xl pb-[env(safe-area-inset-bottom)]">
            <div className="flex justify-around items-center h-16">
                {items.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center justify-center w-full h-full space-y-1",
                                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground transition-colors"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
