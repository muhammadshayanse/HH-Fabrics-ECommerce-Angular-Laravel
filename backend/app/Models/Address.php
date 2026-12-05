<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Address extends Model
{
    protected $fillable = ['user_id', 'label', 'full_name', 'phone', 'city', 'address_line', 'postal_code', 'is_default'];

    protected $casts = ['is_default' => 'boolean'];
}