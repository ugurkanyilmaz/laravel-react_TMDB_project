<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class TmdbController extends Controller
{
    protected string $baseUrl;
    protected ?string $apiKey;
    protected ?string $v4Token;

    public function __construct()
    {
        $cfg = config('services.tmdb');
        $this->baseUrl = rtrim($cfg['base_url'] ?? 'https://api.themoviedb.org/3', '/');
        $this->apiKey = $cfg['key'] ?? null;
        $this->v4Token = $cfg['v4_token'] ?? null;
    }

    protected function tmdbRequest(string $path, array $query = [])
    {
        $url = $this->baseUrl . '/' . ltrim($path, '/');
        if (!$this->v4Token && $this->apiKey && !isset($query['api_key'])) {
            $query['api_key'] = $this->apiKey;
        }

        $request = Http::acceptJson();
        if ($this->v4Token) {
            $request = $request->withToken($this->v4Token);
        }

        return $request->get($url, $query);
    }

    protected function tmdbGet(string $path, array $query = [])
    {
        $res = $this->tmdbRequest($path, $query);
        if ($res->failed()) {
            return response()->json([
                'error' => 'TMDB request failed',
                'status' => $res->status(),
                'body' => $res->json(),
            ], $res->status());
        }
        return response()->json($res->json());
    }

    public function popular(Request $request)
    {
        $page = max(1, (int) $request->query('page', 1));
        return $this->tmdbGet('movie/popular', ['page' => $page]);
    }

    public function search(Request $request)
    {
        $q = (string) $request->query('query', '');
        $page = max(1, (int) $request->query('page', 1));
        return $this->tmdbGet('search/movie', [
            'query' => $q,
            'page' => $page,
            'include_adult' => false,
        ]);
    }

    public function detail(string $id)
    {
        // Include videos so the client can render trailers without extra requests
        return $this->tmdbGet("movie/{$id}", [
            'append_to_response' => 'videos',
        ]);
    }

    public function images(string $id)
    {
        // Fetch posters, backdrops, and logos (if any). Include language-agnostic images as well.
        return $this->tmdbGet("movie/{$id}/images", [
            'include_image_language' => 'en,null',
        ]);
    }

    public function imagesBulk(Request $request)
    {
        $ids = $request->input('ids', []);
        if (!is_array($ids)) {
            return response()->json(['error' => 'ids must be an array'], 422);
        }
        // Normalize, dedupe and cap to reasonable size
        $ids = array_values(array_unique(array_map(fn($v) => (int) $v, $ids)));
        $ids = array_filter($ids, fn($v) => $v > 0);
        $ids = array_slice($ids, 0, 40);

        $results = [];
        foreach ($ids as $mid) {
            $cacheKey = "tmdb_images_{$mid}";
            $json = Cache::remember($cacheKey, now()->addHours(6), function () use ($mid) {
                $res = $this->tmdbRequest("movie/{$mid}/images", [
                    'include_image_language' => 'en,null',
                ]);
                if ($res->successful()) {
                    return $res->json();
                }
                return null;
            });
            if ($json !== null) {
                $results[$mid] = $json;
            } else {
                $results[$mid] = ['error' => true];
            }
        }

        return response()->json(['results' => $results]);
    }
}
