import { renderHook, waitFor } from '@testing-library/react'
import { useMovies } from '@/hooks/useTmdb'

// Mock global fetch
const originalFetch = global.fetch

beforeEach(() => {
  global.fetch = jest.fn(async (url) => {
    if (String(url).includes('/api/tmdb/popular')) {
      return {
        ok: true,
        json: async () => ({ page: 1, total_pages: 2, total_results: 2, results: [
          { id: 1, title: 'A', poster_path: '/a.jpg', backdrop_path: '/ab.jpg', release_date: '2024-01-01', vote_average: 7.5 },
          { id: 2, title: 'B', poster_path: '/b.jpg', backdrop_path: '/bb.jpg', release_date: '2024-01-02', vote_average: 8.0 },
        ] })
      }
    }
    throw new Error('Unexpected URL: ' + url)
  })
})

afterEach(() => {
  global.fetch = originalFetch
})

test('useMovies loads popular movies', async () => {
  const { result } = renderHook(() => useMovies({ query: '', page: 1 }))
  await waitFor(() => expect(result.current.loading).toBe(false))
  expect(result.current.movies).toHaveLength(2)
  expect(result.current.totalResults).toBe(2)
})
