import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { searchParams } = new URL(request.url)
        const search = searchParams.get("search")

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        let query = supabase
            .from("contacts")
            .select("*")
            .eq("user_id", user.id)
            .order("name", { ascending: true })

        if (search) {
            query = query.ilike("name", `%${search}%`)
        }

        const { data, error } = await query

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Contacts API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const json = await request.json()
        const { name, relationship, birthday, email, phone, address, notes, interests } = json

        const { data, error } = await supabase
            .from("contacts")
            .insert({
                user_id: user.id,
                name,
                relationship,
                birthday,
                email,
                phone,
                address,
                notes,
                interests: interests || [], // ensure array
                last_contact: new Date().toISOString() // Default to created date? Or null? Let's say now.
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // If birthday is provided, also create an Important Date entry
        if (birthday) {
            const { error: dateError } = await supabase
                .from("important_dates")
                .insert({
                    user_id: user.id,
                    contact_id: data.id,
                    title: `${name}'s Birthday`,
                    date: birthday, // The actul birth date, recurrence logic will handle "next" occurrence display
                    is_recurring: true,
                    recurrence_type: 'yearly',
                    category: 'birthday'
                })

            if (dateError) console.error("Failed to auto-create birthday event", dateError)
        }

        return NextResponse.json(data)
    } catch (e: any) {
        console.error("Contacts API POST Error:", e)
        return NextResponse.json({ error: e.message || "Invalid request body" }, { status: 400 })
    }
}
