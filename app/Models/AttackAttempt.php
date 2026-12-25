<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttackAttempt extends Model
{
    protected $fillable = ['ip', 'path', 'user_agent'];
}
