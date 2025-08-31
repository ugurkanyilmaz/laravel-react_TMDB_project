<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->all();
        // Normalize phone to +[digits]
        if (isset($data['phone'])) {
            $digits = preg_replace('/\D+/', '', $data['phone']);
            $data['phone'] = '+' . $digits;
        }

        $validator = Validator::make($data, [
            'phone' => ['required', 'regex:/^\+\d{7,15}$/'],
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

    $fullPhone = $data['phone'];

    if (User::where('phone', $fullPhone)->exists()) {
            return response()->json(['phone' => ['This phone is already registered.']], 422);
        }

        $user = User::create([
            'phone' => $fullPhone,
            'password' => Hash::make($data['password']),
        ]);

        return response()->json(['message' => 'register successful', 'user' => $user], 201);
    }

    public function login(Request $request)
    {
        $data = $request->all();
        if (isset($data['phone'])) {
            $digits = preg_replace('/\D+/', '', $data['phone']);
            $data['phone'] = '+' . $digits;
        }

        $validator = Validator::make($data, [
            'phone' => ['required', 'regex:/^\+\d{7,15}$/'],
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $credentials = [
            'phone' => $data['phone'],
            'password' => $data['password'],
        ];

        if (Auth::attempt($credentials)) {
            // session started automatically
            $user = Auth::user();
            return response()->json(['message' => 'Giriş başarılı', 'user' => $user], 200);
        }

        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return response()->json(['message' => 'Logged out'], 200);
    }

    public function me(Request $request)
    {
        if (Auth::check()) {
            return response()->json(['user' => Auth::user()], 200);
        }
        return response()->json(['message' => 'Unauthorized'], 401);
    }
}
