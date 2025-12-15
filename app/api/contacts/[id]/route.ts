import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const supabase = await createClient()
        const { id } = await params

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { data, error } = await supabase
            .from("contacts")
            .select("*")
            .eq("id", id)
            .eq("user_id", user.id)
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 404 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Contact Detail API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const supabase = await createClient()
        const { id } = await params
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const json = await request.json()
        const { name, relationship, birthday, email, phone, address, notes, interests, last_contact } = json

        const updateData: any = {
            name, relationship, birthday, email, phone, address, notes, interests, last_contact
        }

        // Filter undefined
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key])

        const { data, error } = await supabase
            .from("contacts")
            .update(updateData)
            .eq("id", id)
            .eq("user_id", user.id)
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (e: any) {
        console.error("Contact Detail API PUT Error:", e)
        return NextResponse.json({ error: e.message || "Invalid request body" }, { status: 400 })
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const supabase = await createClient()
        const { id } = await params
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { error } = await supabase
            .from("contacts")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (err: any) {
        console.error("Contact Detail API DELETE Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}
