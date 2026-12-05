<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SwatchRequest extends Model
{
    protected $fillable = ['name', 'phone', 'city', 'address_line', 'requested_items', 'status'];
}
