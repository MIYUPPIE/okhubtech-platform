<?php

declare(strict_types=1);

namespace App\Efc;

use DateTimeImmutable;
use DateTimeInterface;

/**
 * Who may enter: students learning one of the four fields.
 * Pure function of the application, the edition rules and a date.
 */
final class Eligibility
{
    /**
     * @param  array<string, mixed>  $applicant  cadre, programme, institution_type, date_of_birth (Y-m-d),
     *                                           study_status, completion_year, guardian_consent, guardian_name, guardian_phone
     * @param  array{min_age:int, max_age:int, guardian_consent_under:int}  $rules
     * @param  array<string, array{label:string, cadre:string, institution_types:list<string>}>  $programmes
     * @return array<string, string> errors keyed by field; empty when eligible
     */
    public static function check(array $applicant, array $rules, array $programmes, DateTimeInterface $asOf): array
    {
        $errors = [];
        $cadre = (string) ($applicant['cadre'] ?? '');
        $programmeKey = (string) ($applicant['programme'] ?? '');
        $programme = $programmes[$programmeKey] ?? null;

        if ($programme === null) {
            $errors['programme'] = 'Choose a recognised programme.';
        } else {
            if ($programme['cadre'] !== $cadre) {
                $errors['cadre'] = sprintf(
                    '%s leads to the %s cadre, so you register as a %s.',
                    $programme['label'],
                    $programme['cadre'],
                    $programme['cadre'],
                );
            }
            $institutionType = (string) ($applicant['institution_type'] ?? '');
            if (! in_array($institutionType, $programme['institution_types'], true)) {
                $errors['institution_type'] = sprintf(
                    '%s is offered at: %s.',
                    $programme['label'],
                    implode(', ', $programme['institution_types']),
                );
            }
        }

        $studyStatus = (string) ($applicant['study_status'] ?? '');
        $year = (int) $asOf->format('Y');
        $completionYear = isset($applicant['completion_year']) ? (int) $applicant['completion_year'] : null;

        if ($studyStatus === 'apprentice' && $cadre !== Cadre::Craftsman->value) {
            $errors['study_status'] = 'Apprentices register in the craftsman cadre.';
        } elseif ($studyStatus === 'current_student' && ($completionYear === null || $completionYear < $year)) {
            $errors['completion_year'] = 'Current students give the year they expect to finish (this year or later).';
        } elseif ($studyStatus === 'recent_graduate' && ($completionYear === null || $completionYear < $year - 1 || $completionYear > $year)) {
            $errors['completion_year'] = 'Recent graduates must have finished within the last 12 months.';
        }

        $dob = DateTimeImmutable::createFromFormat('!Y-m-d', (string) ($applicant['date_of_birth'] ?? ''));
        if ($dob === false) {
            $errors['date_of_birth'] = 'Give your date of birth as YYYY-MM-DD.';

            return $errors;
        }

        $age = self::age($dob, $asOf);
        if ($age < $rules['min_age']) {
            $errors['date_of_birth'] = "Participants must be at least {$rules['min_age']}.";
        } elseif ($age > $rules['max_age']) {
            $errors['date_of_birth'] = "Participants must be {$rules['max_age']} or younger.";
        } elseif ($age < $rules['guardian_consent_under']) {
            $consent = (bool) ($applicant['guardian_consent'] ?? false);
            if (! $consent || trim((string) ($applicant['guardian_name'] ?? '')) === '' || trim((string) ($applicant['guardian_phone'] ?? '')) === '') {
                $errors['guardian_consent'] = "Participants under {$rules['guardian_consent_under']} need a parent or guardian's name, phone and consent.";
            }
        }

        return $errors;
    }

    public static function age(DateTimeInterface $dob, DateTimeInterface $asOf): int
    {
        return (int) DateTimeImmutable::createFromInterface($dob)->diff(DateTimeImmutable::createFromInterface($asOf))->format('%r%y');
    }
}
