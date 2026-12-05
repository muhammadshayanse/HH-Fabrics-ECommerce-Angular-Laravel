<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentProof extends Model
{
    protected $fillable = ['payment_id', 'path', 'original_name', 'mime', 'size_bytes'];

    public function payment() { return $this->belongsTo(Payment::class); }
}