import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const q = searchParams.get("q")
        const type = searchParams.get("type") // 'movie' or 'tv'

        if (!q) {
            return NextResponse.json({ results: [] })
        }

        const apiKey = process.env.TMDB_API_KEY
        if (!apiKey) {
            return NextResponse.json({ error: "Configuration Error: TMDB_API_KEY is missing in server environment." }, { status: 500 })
        }

        const tmdbType = type === 'show' ? 'tv' : 'movie'
        const url = `https://api.themoviedb.org/3/search/${tmdbType}?api_key=${apiKey}&query=${encodeURIComponent(q)}&language=en-US&page=1&include_adult=false`

        const res = await fetch(url)

        if (!res.ok) {
            throw new Error(`TMDB API error: ${res.statusText}`)
        }

        const data = await res.json()

        const results = data.results.slice(0, 10).map((item: any) => ({
            title: item.title || item.name, // Movies use title, TV uses name
            year: (item.release_date || item.first_air_date || "").substring(0, 4),
            overview: item.overview,
            poster_path: item.poster_path,
            cover_url: item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : null,
            tmdb_id: item.id,
            rating: item.vote_average // 0-10, my app uses 0-5. Could scale it? Nah, just store in notes maybe.
        }))

        return NextResponse.json({ results })
    } catch (err: any) {
        console.error("TMDB Search API Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
