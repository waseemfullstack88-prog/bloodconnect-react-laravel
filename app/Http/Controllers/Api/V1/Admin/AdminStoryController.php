<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoryRequest;
use App\Models\Story;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class AdminStoryController extends Controller
{
    /**
     * List all stories for admin management.
     */
    public function index(): JsonResponse
    {
        $stories = Story::orderBy('position', 'asc')->get();

        return response()->json([
            'stories' => $stories,
        ]);
    }

    /**
     * Create a new story.
     */
    public function store(StoryRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $mediaPath = null;
        $thumbnailPath = null;

        $uploadDir = public_path('uploads/stories');
        if (!File::exists($uploadDir)) {
            File::makeDirectory($uploadDir, 0755, true);
        }

        if ($request->hasFile('media_file')) {
            $file = $request->file('media_file');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move($uploadDir, $filename);
            $mediaPath = 'uploads/stories/' . $filename;
        }

        if ($request->hasFile('thumbnail_file')) {
            $thumb = $request->file('thumbnail_file');
            $thumbName = 'thumb_' . time() . '_' . uniqid() . '.' . $thumb->getClientOriginalExtension();
            $thumb->move($uploadDir, $thumbName);
            $thumbnailPath = 'uploads/stories/' . $thumbName;
        }

        $maxPosition = Story::max('position') ?? 0;

        $story = Story::create([
            'type'           => $validated['type'],
            'title'          => $validated['title'],
            'category'       => $validated['category'] ?? null,
            'meta'           => $validated['meta'] ?? null,
            'description'    => $validated['description'] ?? null,
            'media_path'     => $mediaPath,
            'thumbnail_path' => $thumbnailPath,
            'position'       => $maxPosition + 1,
        ]);

        return response()->json([
            'message' => 'Story published successfully.',
            'story'   => $story,
        ], 201);
    }

    /**
     * Reorder story position (move 'up' or 'down').
     */
    public function move(Request $request, $id): JsonResponse
    {
        $request->validate([
            'direction' => ['required', 'string', 'in:up,down'],
        ]);

        $story = Story::findOrFail($id);
        $direction = $request->direction;

        if ($direction === 'up') {
            $swapWith = Story::where('position', '<', $story->position)
                ->orderBy('position', 'desc')
                ->first();
        } else {
            $swapWith = Story::where('position', '>', $story->position)
                ->orderBy('position', 'asc')
                ->first();
        }

        if ($swapWith) {
            $currentPos = $story->position;
            $story->position = $swapWith->position;
            $swapWith->position = $currentPos;

            $story->save();
            $swapWith->save();
        }

        return response()->json([
            'message' => 'Story reordered successfully.',
            'stories' => Story::orderBy('position', 'asc')->get(),
        ]);
    }

    /**
     * Delete story and associated uploaded media.
     */
    public function destroy($id): JsonResponse
    {
        $story = Story::findOrFail($id);

        if ($story->media_path && File::exists(public_path($story->media_path)) && str_starts_with($story->media_path, 'uploads/')) {
            File::delete(public_path($story->media_path));
        }

        if ($story->thumbnail_path && File::exists(public_path($story->thumbnail_path)) && str_starts_with($story->thumbnail_path, 'uploads/')) {
            File::delete(public_path($story->thumbnail_path));
        }

        $story->delete();

        return response()->json([
            'message' => 'Story deleted successfully.',
        ]);
    }
}
