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
            .from("properties")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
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
        const { name, address, purchase_date, purchase_price, current_value, image_url } = json

        // Generate slug
        const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'property'
        let slug = baseSlug

        // Uniqueness check
        const { data: existing } = await supabase
            .from("properties")
            .select("slug")
            .eq("user_id", user.id)
            .eq("slug", slug)
            .single()

        if (existing) {
            slug = `${slug}-${Math.floor(Math.random() * 1000)}`
        }

        const { data, error } = await supabase
            .from("properties")
            .insert({
                user_id: user.id,
                name,
                slug,
                address,
                purchase_date: purchase_date || null,
                purchase_price: purchase_price ? parseFloat(purchase_price) : null,
                current_value: current_value ? parseFloat(current_value) : null,
                image_url
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
