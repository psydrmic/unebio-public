<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Support\Carbon;

/**
 * @property string $status
 * @property Carbon|null $last_read_at
 */
class ConversationUser extends Pivot
{
    protected $fillable = [
        'status',
        'last_read_at',
    ];

    protected $casts = [
        'last_read_at' => 'datetime',
    ];
}
