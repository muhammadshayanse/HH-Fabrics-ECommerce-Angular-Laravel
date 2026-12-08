<?php

namespace App\Services;

use App\Models\User;

/**
 * Customer email verification: HMAC se signed link (host par nirbhar nahi), expiry ke saath.
 * Link email badalte hi bekaar ho jati hai (hash email se bana hai).
 */
class EmailVerification
{
    public static function minutes(): int
    {
        return max(5, (int) config('hh.verify_email_minutes', 1440));
    }

    public static function emailHash(User $u): string
    {
        return sha1(mb_strtolower(trim((string) $u->email)));
    }

    private static function sign(int $id, string $hash, int $expires): string
    {
        return hash_hmac('sha256', $id . '|' . $hash . '|' . $expires, (string) config('app.key'));
    }

    /** Frontend ka link: /verify-email?id=&hash=&expires=&signature= (page ye parameters POST karta hai). */
    public static function url(User $u): string
    {
        $expires = now()->addMinutes(self::minutes())->getTimestamp();
        $q = ['id' => $u->id, 'hash' => self::emailHash($u), 'expires' => $expires];
        $q['signature'] = self::sign((int) $u->id, $q['hash'], $expires);

        return rtrim((string) config('hh.frontend_url'), '/') . '/verify-email?' . http_build_query($q);
    }

    /** Link bhejo (queued). False: zaroorat nahi (pehle se verified, band account, ya email nahi). */
    public static function send(User $u): bool
    {
        if (! $u->email || $u->email_verified_at || $u->is_active === false) return false;
        Notifier::emailVerification($u, self::url($u), self::minutes());
        return true;
    }

    /** @return string 'verified' | 'already_verified'. Galat ya expired link par 422. */
    public static function verify(int $id, string $hash, int $expires, string $signature): string
    {
        if (! hash_equals(self::sign($id, $hash, $expires), $signature)) abort(422, 'This verification link is not valid.');
        if ($expires < now()->getTimestamp()) abort(422, 'This verification link has expired. Please request a new one.');

        $u = User::find($id);
        if (! $u || ! $u->is_active || ! hash_equals(self::emailHash($u), $hash)) abort(422, 'This verification link is not valid.');
        if ($u->email_verified_at) return 'already_verified';

        $u->forceFill(['email_verified_at' => now()])->save();   // UserObserver: purane guest orders yahin jude ge
        return 'verified';
    }
}