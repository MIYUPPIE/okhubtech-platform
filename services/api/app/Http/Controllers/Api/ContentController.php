<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;

final class ContentController
{
    public function home(): JsonResponse
    {
        $content = SiteContent::query()
            ->where('key', 'home')
            ->where('published', true)
            ->first();

        return response()->json($content?->payload ?? $this->defaultHome());
    }

    public function impact(): JsonResponse
    {
        $content = SiteContent::query()
            ->where('key', 'impact')
            ->where('published', true)
            ->first();

        return response()->json($content?->payload ?? $this->defaultImpact());
    }

    /** @return array<string, mixed> */
    private function defaultHome(): array
    {
        return [
            'eyebrow' => 'Built in Ibadan. Built for Africa.',
            'headline' => 'Technology that moves people and institutions forward.',
            'summary' => 'OKHub trains talent and builds AI, robotics, data, web and automation systems for schools, businesses and public institutions.',
            'proof' => [
                ['label' => 'Learners trained', 'value' => 500],
                ['label' => 'Projects delivered', 'value' => 120],
                ['label' => 'Industry partners', 'value' => 10],
                ['label' => 'Awards', 'value' => 15],
            ],
        ];
    }

    /** @return array<string, mixed> */
    private function defaultImpact(): array
    {
        return [
            'metrics' => [
                ['label' => 'Students Trained', 'value' => 500],
                ['label' => 'Projects Completed', 'value' => 120],
                ['label' => 'Awards Won', 'value' => 15],
                ['label' => 'Partners', 'value' => 10],
            ],
        ];
    }
}
