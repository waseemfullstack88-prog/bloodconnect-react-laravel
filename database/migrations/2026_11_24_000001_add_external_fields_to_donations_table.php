<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            // 'request' = donation fulfilling a request inside the system, 'external' = camp/hospital/other
            $table->string('source', 20)->default('request')->after('status');
            $table->string('camp_name', 150)->nullable()->after('source');
            $table->string('location', 200)->nullable()->after('camp_name');
        });
    }

    public function down(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->dropColumn(['source', 'camp_name', 'location']);
        });
    }
};
