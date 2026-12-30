<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VpnPeer extends Model
{
    protected $fillable = ['name', 'config', 'public_key', 'assigned_device_id', 'assigned_at'];

    protected function casts(): array
    {
        return [
            'config' => 'encrypted',
            'assigned_at' => 'datetime',
        ];
    }
}
