<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Category extends Model
{
    use SoftDeletes;

    protected $fillable = ['name', 'slug', 'image_path', 'is_active', 'sort_order'];
    protected $casts = ['is_active' => 'boolean'];

    public function subcategories() { return $this->hasMany(Subcategory::class); }
    public function products() { return $this->hasMany(Product::class); }
}