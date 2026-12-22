<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Story extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'title',
        'category',
        'meta',
        'description',
        'media_path',
        'thumbnail_path',
        'position',
    ];

    protected $appends = [
        'media_url',
        'cover_url',
    ];

    public function isVideo(): bool
    {
        return $this->type === 'video';
    }

    public function getMediaUrlAttribute(): ?string
    {
        return $this->media_path ? asset($this->media_path) : null;
    }

    public function getCoverUrlAttribute(): ?string
    {
        $path = $this->isVideo() ? $this->thumbnail_path : $this->media_path;
        return $path ? asset($path) : null;
    }
}
