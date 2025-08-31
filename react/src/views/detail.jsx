import { useParams, useNavigate } from 'react-router-dom'
import { useMovieDetail, posterUrl, backdropUrl } from '@/hooks/useTmdb'
import { Button } from '@/components/ui/button'

export default function Detail() {
  const { id } = useParams()
  const { movie, loading } = useMovieDetail(id)
  const navigate = useNavigate()

  if (loading) return <div className="min-h-screen bg-neutral-950 text-zinc-100 p-6">Loading...</div>
  if (!movie) return <div className="min-h-screen bg-neutral-950 text-zinc-100 p-6">Not found</div>
  const poster = posterUrl(movie.poster_path, 'w500')
  const backdrop = backdropUrl(movie.backdrop_path, 'w1280')

  const videos = movie?.videos?.results || []
  const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') || videos.find(v => v.site === 'YouTube')

  return (
    <div className="min-h-screen bg-neutral-950 text-zinc-100">
      <div className="relative h-72 w-full overflow-hidden">
        {backdrop && (
          <img src={backdrop} alt={movie.title} className="w-full h-full object-cover opacity-50" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end gap-4">
          {poster && <img src={poster} alt={movie.title} className="w-32 md:w-40 rounded-lg shadow-lg border border-zinc-800" />}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{movie.title}</h1>
            <p className="text-zinc-300 text-sm">{(movie.release_date || '').slice(0,4)} • ⭐ {movie.vote_average?.toFixed?.(1)}</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <h2 className="text-lg font-semibold mb-2">Overview</h2>
        <p className="text-zinc-300">{movie.overview || '—'}</p>
        {trailer && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-3">Trailer</h3>
            <div className="aspect-video w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
              <iframe
                title={trailer.name || 'Trailer'}
                width="100%"
                height="100%"
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <Button onClick={() => navigate(-1)} className="bg-zinc-800 hover:bg-zinc-700">Back</Button>
          {movie.homepage && (
            <a href={movie.homepage} target="_blank" rel="noreferrer">
              <Button className="bg-indigo-600 hover:bg-indigo-500">Official Site</Button>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}