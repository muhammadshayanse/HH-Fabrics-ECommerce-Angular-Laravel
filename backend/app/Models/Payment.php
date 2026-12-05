<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = ['order_id', 'method', 'amount', 'status', 'reference', 'verified_by', 'verified_at', 'notes'];
    protected $casts = ['verified_at' => 'datetime'];

    public function order() { return $this->belongsTo(Order::class); }
    public function proofs() { return $this->hasMany(PaymentProof::class); }
}