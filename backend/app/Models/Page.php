<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    protected $fillable = ['slug', 'title', 'body', 'is_published', 'meta_title', 'meta_description'];
    protected $casts = ['is_published' => 'boolean'];
}
