import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { searchParams } = new URL(request.url)
        const type = searchParams.get("type") // Filter by type if needed

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        let query = supabase
            .from("media_items")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })

        if (type) {
            query = query.eq("type", type)
        }

        const { data, error } = await query

        if (error) throw error

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Vault API GET Error:", err)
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
        const { title, type, status, rating, notes, image_url, year } = json

        const { data, error } = await supabase
            .from("media_items")
            .insert({
                user_id: user.id,
                title,
                type,
                status: status || 'todo',
                rating: rating || 0,
                notes,
                image_url,
                year
            })
            .select()
            .single()

        if (error) throw error

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Vault API POST Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

// Add PUT/DELETE handlers locally if needed, or in separate [id] route.
// Let's add simple DELETE by ID via query param for speed, or distinct id route.
// Standard practice is [id]/route.ts. I'll make one for update/delete.
