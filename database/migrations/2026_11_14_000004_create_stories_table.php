<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stories', function (Blueprint $table) {
            $table->id();
            $table->string('type', 10);                    // 'image' or 'video'
            $table->string('title');
            $table->string('category')->nullable();        // e.g. "VLOG #12"
            $table->string('meta')->nullable();            // e.g. "5:20 • By Hassan Ali"
            $table->text('description')->nullable();
            $table->string('media_path')->nullable();      // relative to public/
            $table->string('thumbnail_path')->nullable();  // relative to public/
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();

            $table->index(['type', 'position']);
        });

        $now = now();
        DB::table('stories')->insert([
            [
                'type' => 'video',
                'title' => 'Why I Donate Every 3 Months',
                'category' => 'VLOG #12',
                'meta' => '5:20 • By Hassan Ali',
                'description' => null,
                'media_path' => null,
                'thumbnail_path' => 'images/vlog1.png',
                'position' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'type' => 'video',
                'title' => 'A Day in the Life of a Rescue Worker',
                'category' => 'BEHIND THE SCENES',
                'meta' => '8:45 • Rescue 1122 Team',
                'description' => null,
                'media_path' => null,
                'thumbnail_path' => 'images/vlog2.png',
                'position' => 2,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'type' => 'image',
                'title' => 'University Mega Blood Drive',
                'category' => null,
                'meta' => null,
                'description' => 'Over 500 students gathered to donate blood in a single day, breaking the regional record.',
                'media_path' => 'images/featured_blood_drive.png',
                'thumbnail_path' => null,
                'position' => 3,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'type' => 'image',
                'title' => 'A Second Chance at Life',
                'category' => null,
                'meta' => null,
                'description' => '"Without the 4 pints of O- blood from unknown heroes, I wouldn\'t be here today." - Ayesha\'s Story.',
                'media_path' => 'images/happy_recipient.png',
                'thumbnail_path' => null,
                'position' => 4,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'type' => 'image',
                'title' => 'Our Dedicated Medical Staff',
                'category' => null,
                'meta' => null,
                'description' => 'Meet the unsung heroes who work around the clock to ensure every donation is safe and swift.',
                'media_path' => 'images/medical_team.png',
                'thumbnail_path' => null,
                'position' => 5,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('stories');
    }
};
