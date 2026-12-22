<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('direct_blood_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipient_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('donor_id')->constrained('users')->onDelete('cascade');
            $table->string('blood_group', 10);
            $table->unsignedTinyInteger('units')->default(1);
            $table->string('hospital_location', 255);
            $table->string('patient_name', 150);
            $table->string('contact_phone', 50);
            $table->text('message')->nullable();
            $table->string('status', 20)->default('Pending'); // 'Pending', 'Accepted', 'Completed', 'Cancelled', 'Declined'
            $table->timestamps();

            $table->index(['donor_id', 'status']);
            $table->index(['recipient_id', 'status']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('direct_blood_requests');
    }
};
