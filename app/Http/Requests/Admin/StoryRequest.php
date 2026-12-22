<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'type'           => ['required', 'string', 'in:image,video'],
            'title'          => ['required', 'string', 'max:255'],
            'category'       => ['nullable', 'string', 'max:100'],
            'meta'           => ['nullable', 'string', 'max:150'],
            'description'    => ['nullable', 'string', 'max:1000'],
            'media_file'     => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,mp4,mov,avi', 'max:20480'], // max 20MB
            'thumbnail_file' => ['nullable', 'file', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
        ];
    }
}
