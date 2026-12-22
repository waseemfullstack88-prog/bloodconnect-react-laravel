<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('group')->default('contact');
            $table->timestamps();

            $table->index('key');
            $table->index('group');
        });

        // Seed initial contact details
        DB::table('settings')->insert([
            [
                'key'        => 'contact_email',
                'value'      => 'contact@bloodconnect.example.com',
                'group'      => 'contact',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key'        => 'contact_phone',
                'value'      => '+923000000000',
                'group'      => 'contact',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key'        => 'contact_whatsapp',
                'value'      => '+923000000000',
                'group'      => 'contact',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key'        => 'contact_address',
                'value'      => 'Online Blood Donation System — Pakistan',
                'group'      => 'contact',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
