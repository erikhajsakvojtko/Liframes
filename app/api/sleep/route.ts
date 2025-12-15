import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { searchParams } = new URL(request.url)
        const date = searchParams.get("date")

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        let query = supabase
            .from("sleep_logs")
            .select("*")
            .eq("user_id", user.id)
            .order("date", { ascending: false })

        if (date) {
            query = query.eq("date", date)
        } else {
            query = query.limit(7) // Default to last 7 entries
        }

        const { data, error } = await query

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Sleep API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}

export async function POST(request: Request) {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const json = await request.json()
        const { date, bedtime, wakeTime } = json

        let durationMinutes = null
        if (bedtime && wakeTime) {
            const [bedH, bedM] = bedtime.split(':').map(Number)
            const [wakeH, wakeM] = wakeTime.split(':').map(Number)

            let bedInMinutes = bedH * 60 + bedM
            let wakeInMinutes = wakeH * 60 + wakeM

            // Assume if wake time is earlier than bed time, it's the next day
            // But we need to be careful. Ideally we'd have full timestamps.
            // For simple daily tracking: if wake < bed, assume +24h

            if (wakeInMinutes < bedInMinutes) {
                wakeInMinutes += 24 * 60
            }

            durationMinutes = wakeInMinutes - bedInMinutes
        }

        const { data, error } = await supabase
            .from("sleep_logs")
            .upsert({
                user_id: user.id,
                date, // YYYY-MM-DD
                bedtime,
                wake_time: wakeTime,
                duration_minutes: durationMinutes
            }, {
                onConflict: 'user_id, date'
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (e) {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
    }
}

export async function DELETE(request: Request) {
    try {
        const supabase = await createClient()
        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        if (!id) {
            return NextResponse.json({ error: "Missing id" }, { status: 400 })
        }

        const { error } = await supabase
            .from("sleep_logs")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (err: any) {
        console.error("Sleep API DELETE Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}
