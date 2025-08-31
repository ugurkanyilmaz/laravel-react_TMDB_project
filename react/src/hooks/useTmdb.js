import { useEffect, useMemo, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

async function fetchJson(path, { signal } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`API ${res.status}: ${text || res.statusText}`)
  }
  return res.json()
}

export function posterUrl(path, size = 'w500') {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null
}
export function backdropUrl(path, size = 'w780') {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null
}

export function buildImageSet(movie, imagesJson) {
  const set = []
  const basicPoster = posterUrl(movie?.poster_path)
  const basicBackdrop = backdropUrl(movie?.backdrop_path)
  if (basicPoster) set.push(basicPoster)
  if (basicBackdrop) set.push(basicBackdrop)
  const posters = imagesJson?.posters || []
  const backdrops = imagesJson?.backdrops || []
  for (const p of posters.slice(0, 10)) {
    const u = posterUrl(p.file_path)
    if (u) set.push(u)
  }
  for (const b of backdrops.slice(0, 10)) {
    const u = backdropUrl(b.file_path)
    if (u) set.push(u)
  }
  // de-duplicate
  return Array.from(new Set(set))
}

export function useMovies({ query = '', page = 1 }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [meta, setMeta] = useState({ page: 1, total_pages: 1, total_results: 0 })
  const [hasMore, setHasMore] = useState(true)

  // Debounce query
  const debouncedQuery = useMemo(() => query.trim(), [query])

  useEffect(() => {
    const ctrl = new AbortController()
    setLoading(true)
    setError(null)
    const url = debouncedQuery
      ? `/api/tmdb/search?query=${encodeURIComponent(debouncedQuery)}&page=${page}`
      : `/api/tmdb/popular?page=${page}`

    const t = setTimeout(() => {
      fetchJson(url, { signal: ctrl.signal })
        .then((json) => {
          setData(json.results || [])
          const m = {
            page: json.page ?? page,
            total_pages: json.total_pages ?? 1,
            total_results: json.total_results ?? (json.results?.length || 0),
          }
          setMeta(m)
          setHasMore((m.page || 1) < (m.total_pages || 1))
        })
        .catch((e) => { if (e.name !== 'AbortError') setError(e.message) })
        .finally(() => setLoading(false))
    }, debouncedQuery ? 400 : 0)

    return () => { ctrl.abort(); clearTimeout(t) }
  }, [debouncedQuery, page])

  return { movies: data, loading, error, hasMore, page: meta.page, totalPages: meta.total_pages, totalResults: meta.total_results }
}

export function useMovieDetail(id) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    const ctrl = new AbortController()
    setLoading(true)
    setError(null)
    fetchJson(`/api/tmdb/detail/${id}`, { signal: ctrl.signal })
      .then((json) => setData(json))
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message) })
      .finally(() => setLoading(false))
    return () => ctrl.abort()
  }, [id])

  return { movie: data, loading, error }
}

export function useMovieImages(id) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    const ctrl = new AbortController()
    setLoading(true)
    setError(null)
    fetchJson(`/api/tmdb/images/${id}`, { signal: ctrl.signal })
      .then((json) => setData(json))
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message) })
      .finally(() => setLoading(false))
    return () => ctrl.abort()
  }, [id])

  return { images: data, loading, error }
}

export async function fetchMovieImages(id, { signal } = {}) {
  return fetchJson(`/api/tmdb/images/${id}`, { signal })
}

export async function fetchMovieImagesBulk(ids, { signal } = {}) {
  const res = await fetch(`${API_BASE}/api/tmdb/images/bulk`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    signal,
    body: JSON.stringify({ ids }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`API ${res.status}: ${text || res.statusText}`)
  }
  return res.json()
}
