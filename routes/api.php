<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TmdbController;

// Auth routes need session cookies -> use web middleware
Route::middleware('web')->group(function () {
	Route::post('/register', [AuthController::class, 'register']);
	Route::post('/login',    [AuthController::class, 'login']);
	Route::post('/logout',   [AuthController::class, 'logout']);
	Route::get('/me',        [AuthController::class, 'me']);
});

// TMDB proxy routes
Route::get('/tmdb/popular', [TmdbController::class, 'popular']);
Route::get('/tmdb/search',  [TmdbController::class, 'search']);
Route::get('/tmdb/detail/{id}', [TmdbController::class, 'detail']);
Route::get('/tmdb/images/{id}', [TmdbController::class, 'images']);
Route::post('/tmdb/images/bulk', [TmdbController::class, 'imagesBulk']);

