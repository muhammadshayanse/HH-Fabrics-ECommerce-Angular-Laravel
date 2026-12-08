<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\EmailVerification;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    /** Public (link doosre device par bhi khul sakti hai). Sirf POST: email scanners GET se verify na kar saken. */
    public function verify(Request $r)
    {
        $d = $r->validate([
            'id' => 'required|integer|min:1',
            'hash' => 'required|string|size:40',
            'expires' => 'required|integer',
            'signature' => 'required|string|size:64',
        ]);

        $status = EmailVerification::verify((int) $d['id'], $d['hash'], (int) $d['expires'], $d['signature']);
        return ['status' => $status, 'emailVerified' => true];
    }

    /** Login user ke liye nayi link. Route par throttle:3,10 (per user). */
    public function resend(Request $r)
    {
        $u = $r->user();
        if ($u->email_verified_at) return ['status' => 'already_verified'];

        EmailVerification::send($u);
        return ['status' => 'sent'];
    }
}