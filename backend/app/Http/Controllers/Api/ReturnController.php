<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReturnRequestResource;
use App\Models\ReturnRequest;
use App\Services\AfterSalesService;
use Illuminate\Http\Request;

class ReturnController extends Controller
{
    public function __construct(private AfterSalesService $svc) {}

    public function store(Request $r, string $no)
    {
        $d = $r->validate([
            'type' => 'required|in:return,exchange',
            'reason' => 'required|string|min:3|max:160',
            'details' => 'nullable|string|max:1000',
            'items' => 'nullable|array|max:30',
            'items.*' => 'integer',
            'confirmUncut' => 'accepted',
        ]);

        $req = $this->svc->requestReturn($r->user(), $no, $d);
        return (new ReturnRequestResource($req->load('order')))->response()->setStatusCode(201);
    }

    public function index(Request $r)
    {
        $list = ReturnRequest::with('order:id,order_number')->where('user_id', $r->user()->id)->latest('id')->get();
        return ReturnRequestResource::collection($list);
    }
}