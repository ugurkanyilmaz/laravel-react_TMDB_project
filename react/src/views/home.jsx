import { useEffect, useMemo, useRef, useState } from 'react'
import { useMovies, posterUrl, backdropUrl, fetchMovieImagesBulk, buildImageSet } from '@/hooks/useTmdb'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { useAuth, useAuthGuard } from '@/hooks/useAuth'
import { Navigate } from 'react-router-dom'

export default function Home() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const { movies, loading, hasMore } = useMovies({ query, page })
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { checking, user } = useAuthGuard()

  // Accumulate movies across pages for infinite scroll; reset on new search (page===1)
  const [items, setItems] = useState([])
  const prevPageRef = useRef(1)
  useEffect(() => {
    if (page === 1) {
      setItems(movies)
    } else if (movies && movies.length) {
      setItems((prev) => {
        const ids = new Set(prev.map((x) => x.id))
        const merged = [...prev]
        for (const m of movies) if (!ids.has(m.id)) merged.push(m)
        return merged
      })
    }
    prevPageRef.current = page
  }, [movies, page])

  // Build a rotating image set for each movie
  const [imageMap, setImageMap] = useState({}) // id -> [urls]
  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    async function fillBulk() {

      const toLoad = items.filter(m => !imageMap[m.id]).map(m => m.id).slice(0, 40)
      if (toLoad.length === 0) return
      try {
        const data = await fetchMovieImagesBulk(toLoad, { signal: controller.signal })
        const results = data?.results || {}
        if (cancelled) return
        setImageMap(prev => {
          const next = { ...prev }
          for (const m of items) {
            if (next[m.id]) continue
            const json = results[m.id]
            const urls = buildImageSet(m, json)
            next[m.id] = urls
          }
          return next
        })
      } catch (_) {
        // fallback: still seed with basic poster/backdrop to avoid empty cards
        if (cancelled) return
        setImageMap(prev => {
          const next = { ...prev }
          for (const m of items) {
            if (!next[m.id]) next[m.id] = buildImageSet(m, null)
          }
          return next
        })
      }
    }
    fillBulk()
    return () => { cancelled = true; controller.abort() }
  }, [items])

  const idxRef = useRef(0)
  const rotating = useMemo(() => items.map(m => {
    const urls = imageMap[m.id] || [posterUrl(m.poster_path) || backdropUrl(m.backdrop_path)].filter(Boolean)
    return {
      id: m.id,
      title: m.title,
      rating: m.vote_average,
      year: (m.release_date || '').slice(0,4),
      images: urls,
      idx: 0,
      overview: m.overview,
    }
  }), [items, imageMap])

  const [display, setDisplay] = useState([])
  useEffect(() => setDisplay(rotating), [rotating])
  useEffect(() => {
    const t = setInterval(() => {
      if (display.length === 0) return
      setDisplay(prev => prev.map(item => {
        const len = item.images?.length || 0
        if (len < 2) return item
        const nextIdx = ((item.idx ?? 0) + 1) % len
        return { ...item, idx: nextIdx }
      }))
    }, 3000)
    return () => clearInterval(t)
  }, [display])

  // infinite scroll
  const sentinelRef = useRef(null)
  const loadLockRef = useRef(false)
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      const e = entries[0]
      if (!e.isIntersecting) return
      if (!hasMore || loading || loadLockRef.current) return
      loadLockRef.current = true
      setPage((p) => p + 1)
    }, { rootMargin: '800px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [hasMore, loading])

  useEffect(() => { if (!loading) loadLockRef.current = false }, [loading])

  if (!checking && !user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-zinc-100">
      <header className="sticky top-0 z-10 bg-neutral-950/80 backdrop-blur border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <Input
            value={query}
            onChange={(e) => { setPage(1); setItems([]); setQuery(e.target.value) }}
            placeholder="Search movies..."
            className="bg-neutral-900 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 flex-1"
          />
          <Button onClick={async () => { await logout(); navigate('/login') }} className="bg-zinc-800 hover:bg-zinc-700">
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        {loading && display.length === 0 && <p className="text-zinc-400">Loading...</p>}
        {!loading && display.length === 0 && (
          <p className="text-zinc-400">No results.</p>
        )}

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {display.map((m) => (
            <div
              key={m.id}
        className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-neutral-900/70 hover:bg-neutral-900 transition-all duration-500 h-[180px] md:h-[200px] lg:h-[220px]"
            >
              <div className="absolute inset-0 flex">
                <img
                  src={(m.images && m.images[m.idx || 0]) || ''}
                  alt={m.title}
          className="h-full w-[180px] md:w-[200px] lg:w-[220px] object-cover border-r border-zinc-800 transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <div className="relative flex-1">
                  <img
                    src={(m.images && m.images[((m.idx || 0) + 1) % (m.images?.length || 1)]) || ''}
                    alt={m.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-105"
                    aria-hidden
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                  <div className="relative h-full p-4 md:p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg md:text-2xl font-bold line-clamp-1">{m.title}</h3>
                      <p className="text-xs md:text-sm text-zinc-400">
                        {m.year} • ⭐ {m.rating?.toFixed?.(1) ?? m.rating}
                      </p>
                      <p className="mt-2 text-xs md:text-sm text-zinc-300 line-clamp-2 md:line-clamp-3">{m.overview}</p>
                    </div>
                    <div>
                      <Button
                        onClick={() => navigate(`/detail/${m.id}`)}
                        className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm"
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover grow*/}
              <div className="pointer-events-none absolute inset-0 scale-100 group-hover:scale-[1.03] md:group-hover:scale-[1.05] transition-transform duration-500" />
            </div>
          ))}
        </div>

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} />
        {loading && display.length > 0 && (
          <p className="text-center text-zinc-400 py-4">Loading more…</p>
        )}
        {!hasMore && display.length > 0 && (
          <p className="text-center text-zinc-500 py-6">You reached the end.</p>
        )}
      </main>
    </div>
  )
}