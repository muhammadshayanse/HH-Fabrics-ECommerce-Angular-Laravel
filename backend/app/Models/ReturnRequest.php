<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReturnRequest extends Model
{
    protected $fillable = [
        'order_id', 'user_id', 'type', 'reason', 'details', 'status', 'resolution',
        'admin_note', 'decided_by', 'decided_at',
    ];
    protected $casts = ['decided_at' => 'datetime'];

    public function order() { return $this->belongsTo(Order::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(ReturnRequestItem::class); }
}