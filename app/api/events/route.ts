import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { addYears, isAfter, isBefore, parseISO, setYear } from "date-fns"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Fetch all events for the user
        const { data: events, error } = await supabase
            .from("important_dates")
            .select("*, contacts(name, avatar_url)")
            .eq("user_id", user.id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // Process recurring events to find the "next" occurrence
        const today = new Date()
        const upcomingEvents = events.map((event: any) => {
            let nextDate = parseISO(event.date)

            if (event.is_recurring && event.recurrence_type === 'yearly') {
                // Find next occurrence
                const currentYearDate = setYear(nextDate, today.getFullYear())
                if (isBefore(currentYearDate, today)) {
                    nextDate = addYears(currentYearDate, 1)
                } else {
                    nextDate = currentYearDate
                }
            }

            return {
                ...event,
                nextDate,
                contactName: event.contacts?.name
            }
        })

        // Filter for events in the next (e.g.) 30 days and sort
        const sortedEvents = upcomingEvents
            .sort((a: any, b: any) => a.nextDate.getTime() - b.nextDate.getTime())
        // .slice(0, 5) // Limit to top 5? Frontend can view all.

        return NextResponse.json(sortedEvents)
    } catch (err: any) {
        console.error("Events API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}
