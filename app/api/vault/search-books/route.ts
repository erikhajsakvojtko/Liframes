import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const q = searchParams.get("q")

        if (!q) {
            return NextResponse.json({ results: [] })
        }

        const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=10&fields=title,author_name,cover_i,first_publish_year,key`)

        if (!res.ok) {
            throw new Error(`Open Library API error: ${res.statusText}`)
        }

        const data = await res.json()

        const results = data.docs.map((book: any) => ({
            title: book.title,
            author: book.author_name?.[0] || "Unknown",
            year: book.first_publish_year,
            cover_url: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : null,
            open_library_id: book.key
        }))

        return NextResponse.json({ results })
    } catch (err: any) {
        console.error("Book Search API Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
