<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;
use App\Models\User;

class TmdbApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_auth_register_login_me_logout_flow(): void
    {
        // Register
        $register = $this->postJson('/api/register', [
            'phone' => '+905551112233',
            'password' => 'secret12',
        ]);
        $register->assertStatus(201);

        // Login
        $login = $this->postJson('/api/login', [
            'phone' => '+905551112233',
            'password' => 'secret12',
        ]);
        $login->assertStatus(200);

        // Me (should be authenticated)
        $me = $this->get('/api/me');
        $me->assertStatus(200)->assertJsonStructure(['user' => ['id', 'phone']]);

        // Logout
        $logout = $this->post('/api/logout');
        $logout->assertStatus(200);

        // Me after logout should be 401
        $me2 = $this->get('/api/me');
        $me2->assertStatus(401);
    }

    public function test_tmdb_proxy_endpoints_exist(): void
    {
        // We don't require real TMDB keys in tests; we assert not 404 and JSON response structure when possible
        $popular = $this->get('/api/tmdb/popular');
        $popular->assertStatus(200);

        $search = $this->get('/api/tmdb/search?query=matrix');
        $search->assertStatus(200);

        // For detail, use a common ID like 603 (The Matrix). Even if upstream fails, our controller returns status passthrough,
        // so only assert that route responds (not 404).
        $detail = $this->get('/api/tmdb/detail/603');
        $detail->assertStatus(200);

        $images = $this->get('/api/tmdb/images/603');
        $images->assertStatus(200);

        $bulk = $this->postJson('/api/tmdb/images/bulk', ['ids' => [603, 604]]);
        $bulk->assertStatus(200)->assertJsonStructure(['results']);
    }
}
