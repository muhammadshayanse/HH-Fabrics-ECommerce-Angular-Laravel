<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Warehouse extends Model
{
    protected $fillable = ['name', 'code', 'city', 'address', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];

    public function stocks() { return $this->hasMany(VariantStock::class); }
}