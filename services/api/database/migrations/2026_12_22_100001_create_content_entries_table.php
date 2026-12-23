<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Editable site content. One row per item of a collection (a product, a kit)
 * or one row per document (the CCTV page). The shape of `data` is the
 * contract in resources/contracts/content/schemas, enforced on every save.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('content_entries', function (Blueprint $table): void {
            $table->id();
            $table->string('collection', 64);
            $table->string('key', 128);
            $table->string('title');
            $table->unsignedInteger('position')->default(0);
            $table->boolean('published')->default(true);
            $table->json('data');
            $table->unsignedInteger('revision')->default(1);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['collection', 'key']);
            $table->index(['collection', 'published', 'position']);
        });

        Schema::create('content_revisions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('content_entry_id')->constrained('content_entries')->cascadeOnDelete();
            $table->unsignedInteger('revision');
            $table->string('title');
            $table->boolean('published');
            $table->json('data');
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('note')->nullable();
            $table->timestamp('created_at');

            $table->unique(['content_entry_id', 'revision']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('content_revisions');
        Schema::dropIfExists('content_entries');
    }
};
