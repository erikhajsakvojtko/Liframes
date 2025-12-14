import { Navigation } from "@/components/bespoke/Navigation"

export default function MainLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground relative selection:bg-primary/20">
            <Navigation />

            {/* Main Content Area */}
            {/* Mobile: Padded bottom for nav, centered width */}
            {/* Desktop: Padded left for sidebar, limited width content */}
            <main className="flex-1 w-full max-w-md md:max-w-6xl mx-auto p-4 md:p-8 pb-32 md:pb-8 md:pl-72 transition-all duration-300">
                {children}
            </main>
        </div>
    )
}
