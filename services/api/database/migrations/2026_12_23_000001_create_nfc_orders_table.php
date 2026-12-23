<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * NFC card orders from okhubtech.com/nfc. One row per order reference; the
 * order PDF sits on the private disk (pdf_path) and is never public.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nfc_orders', function (Blueprint $table): void {
            $table->id();
            $table->string('ref', 20)->unique();
            $table->string('name', 100);
            $table->string('phone', 30)->default('');
            $table->text('caption');
            $table->string('pdf_path');
            $table->unsignedInteger('pdf_size');
            $table->string('status', 24)->default('new');
            $table->string('whatsapp_message_id')->nullable();
            $table->string('whatsapp_error', 500)->nullable();
            $table->timestamp('whatsapp_sent_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nfc_orders');
    }
};
