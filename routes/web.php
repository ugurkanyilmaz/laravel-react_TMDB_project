<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

// Session-based auth routes (for SPA with cookies)
// Frontend must send requests with credentials (fetch/axios with credentials included)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout']);

// Note: If frontend runs on different origin (localhost:3000), enable CORS 'supports_credentials' => true
