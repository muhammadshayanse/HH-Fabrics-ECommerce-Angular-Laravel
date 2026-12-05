<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WholesaleInquiry extends Model
{
    protected $fillable = ['business_name', 'contact_name', 'phone', 'email', 'city', 'expected_monthly_suits', 'message', 'status'];
}
