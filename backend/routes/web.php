<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'Hunah',
    'status' => 'ok',
    'api' => '/api/v1',
]));
