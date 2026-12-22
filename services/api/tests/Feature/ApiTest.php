<?php

namespace Tests\Feature;

use App\Models\NewsletterSubscriber;
use App\Models\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_reports_api_health(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJson(['status' => 'ok', 'service' => 'okhub-api']);
    }

    public function test_returns_home_content_and_impact_metrics(): void
    {
        $this->getJson('/api/v1/content/home')
            ->assertOk()
            ->assertJsonPath('proof.0.label', 'Learners trained');

        $this->getJson('/api/v1/impact')
            ->assertOk()
            ->assertJsonCount(4, 'metrics');
    }

    public function test_validates_and_stores_contact_submissions(): void
    {
        $this->postJson('/api/v1/contact', [
            'name' => 'Ada',
            'email' => 'ada@example.com',
            'interest' => 'AI training',
            'message' => 'We need an AI workshop for our engineering team.',
        ])
            ->assertCreated()
            ->assertJson(['success' => true]);

        $this->assertDatabaseHas('contact_submissions', [
            'email' => 'ada@example.com',
            'interest' => 'AI training',
        ]);

        $this->postJson('/api/v1/contact', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'interest', 'message']);
    }

    public function test_deduplicates_newsletter_subscribers(): void
    {
        $payload = ['email' => 'reader@example.com', 'source' => 'homepage'];

        $this->postJson('/api/v1/newsletter', $payload)->assertCreated();
        $this->postJson('/api/v1/newsletter', $payload)->assertOk();

        $this->assertSame(1, NewsletterSubscriber::where('email', 'reader@example.com')->count());
    }

    public function test_published_site_content_is_served_and_admin_edits_are_protected(): void
    {
        SiteContent::query()->create([
            'key' => 'home',
            'payload' => ['headline' => 'Updated from the CMS'],
            'published' => true,
        ]);

        $this->getJson('/api/v1/content/home')
            ->assertOk()
            ->assertJson(['headline' => 'Updated from the CMS']);

        config(['services.content_admin_token' => 'test-secret-token']);

        $this->putJson('/api/v1/admin/content/home', [
            'payload' => ['headline' => 'Managed safely'],
            'published' => true,
        ])->assertUnauthorized();

        $this->withToken('test-secret-token')
            ->putJson('/api/v1/admin/content/home', [
                'payload' => ['headline' => 'Managed safely'],
                'published' => true,
            ])
            ->assertOk()
            ->assertJsonPath('payload.headline', 'Managed safely');
    }
}
