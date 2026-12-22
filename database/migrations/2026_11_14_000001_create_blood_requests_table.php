<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blood_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('patient_name', 150);
            $table->string('patient_cnic', 25);
            $table->string('blood_group', 10);
            $table->unsignedTinyInteger('units')->default(1);
            $table->string('hospital_location', 255);
            $table->string('urgency_level', 20)->default('Normal'); // 'Normal', 'High', 'Critical'
            $table->string('status', 20)->default('Pending');       // 'Pending', 'Approved', 'Fulfilled', 'Cancelled', 'Rejected'
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['patient_cnic', 'status']);
            $table->index(['blood_group', 'status']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blood_requests');
    }
};
