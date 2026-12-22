<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('recipient_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('blood_request_id')->nullable()->constrained('blood_requests')->nullOnDelete();
            $table->foreignId('hospital_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('blood_group', 10);
            $table->unsignedTinyInteger('units')->default(1);
            $table->date('donation_date');
            $table->string('status', 20)->default('Completed');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'donation_date']);
            $table->index('recipient_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donations');
    }
};
