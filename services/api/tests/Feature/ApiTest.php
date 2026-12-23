<?php

namespace Tests\Feature;

use App\Models\NewsletterSubscriber;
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

    /** The old hand-rolled /content/home and /impact endpoints are gone; home is a content document now. */
    public function test_home_is_the_content_document_and_the_old_endpoints_are_gone(): void
    {
        $this->artisan('okhub:content-import')->assertSuccessful();

        $this->getJson('/api/v1/content/home')
            ->assertOk()
            ->assertJsonPath('collection', 'home')
            ->assertJsonPath('kind', 'document')
            ->assertJsonStructure(['document' => ['hero' => ['headline'], 'audiences', 'faq']]);
        $this->getJson('/api/v1/impact')->assertNotFound();
        $this->putJson('/api/v1/admin/content/home', ['payload' => []])->assertNotFound();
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
}
