import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { data, error } = await supabase
            .from("subscriptions")
            .select("*")
            .eq("user_id", user.id)
            .order("next_payment_date", { ascending: true })

        if (error) throw error

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Subscriptions API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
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
        const { name, cost, billing_cycle, start_date, category, next_payment_date } = json

        // Basic validation could go here

        const { data, error } = await supabase
            .from("subscriptions")
            .insert({
                user_id: user.id,
                name,
                cost,
                billing_cycle: billing_cycle || 'monthly',
                start_date: start_date || new Date().toISOString().split('T')[0],
                next_payment_date: next_payment_date || start_date,
                category: category || 'other',
                active: true
            })
            .select()
            .single()

        if (error) throw error

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Subscriptions API POST Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
