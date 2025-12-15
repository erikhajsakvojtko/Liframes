
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(
    request: Request,
    props: { params: Promise<{ slug: string }> }
) {
    const params = await props.params;
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // First get the frame ID
        const { data: frame, error: frameError } = await supabase
            .from("frames")
            .select("id")
            .eq("user_id", user.id)
            .eq("slug", params.slug)
            .single()

        if (frameError || !frame) {
            return NextResponse.json({ error: "Frame not found" }, { status: 404 })
        }

        const { data, error } = await supabase
            .from("frame_entries")
            .select("*")
            .eq("user_id", user.id)
            .eq("frame_id", frame.id)
            .order("created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(
    request: Request,
    props: { params: Promise<{ slug: string }> }
) {
    const params = await props.params;
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const json = await request.json()
        const { data: entryData } = json

        // First get the frame ID
        const { data: frame, error: frameError } = await supabase
            .from("frames")
            .select("id")
            .eq("user_id", user.id)
            .eq("slug", params.slug)
            .single()

        if (frameError || !frame) {
            return NextResponse.json({ error: "Frame not found" }, { status: 404 })
        }

        const { data, error } = await supabase
            .from("frame_entries")
            .insert({
                user_id: user.id,
                frame_id: frame.id,
                data: entryData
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
