<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Admin panel access and inbox handling.
 *
 *  - users.role: "admin" manages people and everything else; "editor" edits
 *    content and handles messages. Anyone else has no panel access.
 *  - contact_submissions: who handled a message, when, and a private note.
 *  - newsletter_subscribers: unsubscribing keeps the row so the address is
 *    never silently re-added by an import.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('role', 16)->default('none')->after('password');
            $table->timestamp('last_login_at')->nullable()->after('role');
        });

        Schema::table('contact_submissions', function (Blueprint $table): void {
            $table->text('notes')->nullable();
            $table->timestamp('handled_at')->nullable();
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::table('newsletter_subscribers', function (Blueprint $table): void {
            $table->timestamp('unsubscribed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('newsletter_subscribers', function (Blueprint $table): void {
            $table->dropColumn('unsubscribed_at');
        });
        Schema::table('contact_submissions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('handled_by');
            $table->dropColumn(['notes', 'handled_at']);
        });
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['role', 'last_login_at']);
        });
    }
};
