<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;

class SettingController extends Controller
{
    // Sirf public cheezein. Secret, password, token, mail, smtp wali keys kabhi bahar nahi jatin.
    public function publicSettings()
    {
        $out = Setting::query()->get()
            ->reject(fn ($s) => preg_match('/(secret|password|token|smtp|mail|api_key|private)/i', $s->key . ' ' . $s->group))
            ->mapWithKeys(fn ($s) => [$s->key => $s->typed()]);

        return response()->json((object) $out->all());
    }
}