<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donor_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donor_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('blood_request_id')->constrained('blood_requests')->onDelete('cascade');
            $table->string('blood_group', 10);
            $table->string('urgency_level', 20)->default('Normal');
            $table->string('hospital_location', 255);
            $table->string('patient_name', 150);
            $table->unsignedTinyInteger('units')->default(1);
            $table->string('requester_name', 150)->nullable();
            $table->string('requester_phone', 20)->nullable();
            $table->string('requester_whatsapp', 20)->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamps();

            $table->index(['donor_id', 'is_read']);
            $table->index('blood_request_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donor_alerts');
    }
};
