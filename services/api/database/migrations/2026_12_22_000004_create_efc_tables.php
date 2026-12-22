<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Engineering Family Challenge. See docs/engineering-family-challenge.md.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('efc_editions', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('tagline')->default('One Problem. Different Skills. One Solution.');
            $table->text('summary')->nullable();
            $table->string('status')->default('draft')->index();
            $table->timestamp('registration_opens_at')->nullable();
            $table->timestamp('registration_closes_at')->nullable();
            $table->timestamp('build_starts_at')->nullable();
            $table->timestamp('demo_day_at')->nullable();
            $table->timestamp('finale_at')->nullable();
            $table->unsignedTinyInteger('min_age');
            $table->unsignedTinyInteger('max_age');
            $table->unsignedTinyInteger('guardian_consent_under');
            $table->unsignedTinyInteger('min_distinct_institutions');
            $table->unsignedTinyInteger('min_verified_contributions');
            $table->unsignedTinyInteger('max_hours_per_contribution');
            $table->decimal('viva_pass_mark', 4, 2);
            $table->unsignedTinyInteger('min_judges_per_team');
            $table->json('rubric');
            $table->json('milestones');
            $table->timestamp('results_published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('efc_challenges', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->string('slug');
            $table->string('title');
            $table->text('problem');
            $table->text('brief');
            $table->json('requirements')->nullable();
            $table->string('sponsor_name')->nullable();
            $table->unsignedInteger('budget_cap_ngn')->nullable();
            $table->timestamps();

            $table->unique(['edition_id', 'slug']);
        });

        Schema::create('efc_hubs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->string('slug');
            $table->string('name');
            $table->string('city');
            $table->string('state');
            $table->text('address')->nullable();
            $table->unsignedSmallInteger('team_capacity');
            $table->timestamps();

            $table->unique(['edition_id', 'slug']);
        });

        Schema::create('efc_teams', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->foreignId('challenge_id')->constrained('efc_challenges');
            $table->foreignId('hub_id')->constrained('efc_hubs');
            $table->string('name');
            $table->string('invite_code', 12)->unique();
            $table->string('status')->default('forming')->index();
            $table->string('formed_by')->default('self');
            $table->unsignedBigInteger('contact_participant_id')->nullable();
            $table->text('final_summary')->nullable();
            $table->unsignedInteger('bom_cost_ngn')->nullable();
            $table->unsignedTinyInteger('local_content_percent')->nullable();
            $table->string('demo_video_url')->nullable();
            $table->string('repository_url')->nullable();
            $table->timestamp('final_submitted_at')->nullable();
            $table->boolean('working_demo')->nullable();
            $table->text('demo_notes')->nullable();
            $table->boolean('safety_cleared')->default(false);
            $table->text('status_reason')->nullable();
            $table->boolean('incubation_selected')->default(false);
            $table->timestamps();

            $table->unique(['edition_id', 'name']);
        });

        Schema::create('efc_participants', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->foreignId('hub_id')->constrained('efc_hubs');
            $table->foreignId('preferred_challenge_id')->nullable()->constrained('efc_challenges')->nullOnDelete();
            $table->foreignId('team_id')->nullable()->constrained('efc_teams')->nullOnDelete();
            $table->string('cadre');
            $table->string('full_name');
            $table->string('email');
            $table->string('phone');
            $table->date('date_of_birth');
            $table->string('gender')->nullable();
            $table->string('state_of_residence');
            $table->string('institution_type');
            $table->string('institution_name');
            $table->string('programme');
            $table->string('course_of_study');
            $table->string('level');
            $table->string('study_status');
            $table->unsignedSmallInteger('completion_year')->nullable();
            $table->string('proof_of_study_url');
            $table->string('guardian_name')->nullable();
            $table->string('guardian_phone')->nullable();
            $table->boolean('guardian_consent')->default(false);
            $table->json('skills')->nullable();
            $table->text('motivation')->nullable();
            $table->boolean('matching_opt_in')->default(false);
            $table->string('verification_status')->default('pending')->index();
            $table->text('verification_note')->nullable();
            $table->timestamp('charter_accepted_at')->nullable();
            $table->string('charter_version')->nullable();
            $table->boolean('withdrawn')->default(false);
            $table->char('token_hash', 64)->unique();
            $table->timestamps();

            $table->unique(['edition_id', 'email']);
            // One person per cadre per team. NULL team_ids do not collide.
            $table->unique(['team_id', 'cadre']);
            $table->index(['edition_id', 'hub_id', 'cadre']);
        });

        Schema::create('efc_contributions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('team_id')->constrained('efc_teams')->cascadeOnDelete();
            $table->foreignId('participant_id')->constrained('efc_participants')->cascadeOnDelete();
            $table->string('category');
            $table->string('title');
            $table->text('description');
            $table->string('evidence_url');
            $table->decimal('hours', 5, 2);
            $table->date('worked_on');
            $table->foreignId('verified_by_participant_id')->nullable()->constrained('efc_participants')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->index(['team_id', 'participant_id']);
        });

        Schema::create('efc_milestone_submissions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('team_id')->constrained('efc_teams')->cascadeOnDelete();
            $table->string('milestone_key');
            $table->string('evidence_url');
            $table->text('notes')->nullable();
            $table->foreignId('submitted_by_participant_id')->nullable()->constrained('efc_participants')->nullOnDelete();
            $table->timestamp('submitted_at');
            $table->string('review_status')->default('pending');
            $table->text('review_note')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->unique(['team_id', 'milestone_key']);
        });

        Schema::create('efc_judges', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->string('name');
            $table->string('email');
            $table->string('affiliation')->nullable();
            $table->string('expertise')->nullable();
            $table->char('token_hash', 64)->unique();
            $table->timestamps();

            $table->unique(['edition_id', 'email']);
        });

        Schema::create('efc_scores', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('judge_id')->constrained('efc_judges')->cascadeOnDelete();
            $table->foreignId('team_id')->constrained('efc_teams')->cascadeOnDelete();
            $table->decimal('functionality', 4, 2);
            $table->decimal('innovation', 4, 2);
            $table->decimal('technical_quality', 4, 2);
            $table->decimal('collaboration', 4, 2);
            $table->decimal('affordability', 4, 2);
            $table->decimal('scalability', 4, 2);
            $table->boolean('safety_concern')->default(false);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['judge_id', 'team_id']);
        });

        Schema::create('efc_vivas', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('judge_id')->constrained('efc_judges')->cascadeOnDelete();
            $table->foreignId('participant_id')->constrained('efc_participants')->cascadeOnDelete();
            $table->foreignId('team_id')->constrained('efc_teams')->cascadeOnDelete();
            $table->decimal('score', 4, 2);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['judge_id', 'participant_id']);
        });

        Schema::create('efc_awards', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->string('award_key');
            $table->foreignId('team_id')->constrained('efc_teams')->cascadeOnDelete();
            $table->foreignId('participant_id')->nullable()->constrained('efc_participants')->cascadeOnDelete();
            $table->decimal('basis', 6, 2);
            $table->timestamps();

            $table->unique(['edition_id', 'award_key']);
        });

        Schema::create('efc_certificates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->foreignId('participant_id')->constrained('efc_participants')->cascadeOnDelete();
            $table->foreignId('team_id')->constrained('efc_teams')->cascadeOnDelete();
            $table->string('kind');
            $table->string('award_key')->nullable();
            $table->string('code', 24)->unique();
            $table->timestamp('issued_at');
            $table->timestamps();
        });

        Schema::create('efc_activity', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('edition_id')->constrained('efc_editions')->cascadeOnDelete();
            $table->string('actor_type');
            $table->unsignedBigInteger('actor_id')->nullable();
            $table->string('action')->index();
            $table->string('subject_type')->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->json('meta')->nullable();
            $table->timestamp('created_at');
        });
    }

    public function down(): void
    {
        foreach ([
            'efc_activity', 'efc_certificates', 'efc_awards', 'efc_vivas', 'efc_scores', 'efc_judges',
            'efc_milestone_submissions', 'efc_contributions', 'efc_participants', 'efc_teams',
            'efc_hubs', 'efc_challenges', 'efc_editions',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
