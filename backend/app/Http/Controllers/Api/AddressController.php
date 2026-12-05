<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Support\Phone;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    private function shape(Address $a): array
    {
        return [
            'id' => $a->id,
            'label' => $a->label ?? '',
            'fullName' => $a->full_name,
            'phone' => $a->phone,
            'city' => $a->city,
            'address' => $a->address_line,
            'isDefault' => (bool) $a->is_default,
        ];
    }

    private function payload(Request $r): array
    {
        $d = $r->validate([
            'label' => 'nullable|string|max:40',
            'fullName' => 'required|string|min:2|max:120',
            'phone' => 'required|string|max:20',
            'city' => 'required|string|max:80',
            'address' => 'required|string|max:255',
        ]);
        return [
            'label' => $d['label'] ?? null,
            'full_name' => $d['fullName'],
            'phone' => Phone::normalize($d['phone']),
            'city' => $d['city'],
            'address_line' => $d['address'],
        ];
    }

    private function mine(Request $r, int $id): Address
    {
        return Address::where('user_id', $r->user()->id)->findOrFail($id);
    }

    public function index(Request $r)
    {
        return Address::where('user_id', $r->user()->id)->orderByDesc('is_default')->orderBy('id')->get()
            ->map(fn ($a) => $this->shape($a))->values();
    }

    public function store(Request $r)
    {
        $p = $this->payload($r);
        $uid = $r->user()->id;
        $first = ! Address::where('user_id', $uid)->exists();
        $a = Address::create($p + ['user_id' => $uid, 'is_default' => $first]);
        return response()->json($this->shape($a), 201);
    }

    public function update(Request $r, int $id)
    {
        $a = $this->mine($r, $id);
        $a->update($this->payload($r));
        return $this->shape($a->fresh());
    }

    public function destroy(Request $r, int $id)
    {
        $a = $this->mine($r, $id);
        $wasDefault = $a->is_default;
        $a->delete();
        if ($wasDefault) {
            Address::where('user_id', $r->user()->id)->orderBy('id')->first()?->update(['is_default' => true]);
        }
        return response()->json(['message' => 'Deleted.']);
    }

    public function makeDefault(Request $r, int $id)
    {
        $a = $this->mine($r, $id);
        Address::where('user_id', $r->user()->id)->update(['is_default' => false]);
        $a->update(['is_default' => true]);
        return $this->shape($a->fresh());
    }
}