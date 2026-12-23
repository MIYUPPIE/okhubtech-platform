<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Orders and enquiries from the site (kit orders, bootcamp applications,
 * school proposals, CCTV quotes, service and project enquiries). Each is
 * stored here before the visitor continues on WhatsApp, so none is lost.
 * Fields per kind: contracts/leads/lead.schema.json.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table): void {
            $table->id();
            $table->string('ref', 20)->unique();
            $table->string('kind', 40);
            $table->string('status', 16)->default('new');
            $table->string('name');
            $table->string('phone', 40);
            $table->string('email')->nullable();
            $table->json('details');
            $table->text('message')->nullable();
            $table->string('source_page', 200);
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index(['kind', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leads');
    }
};
