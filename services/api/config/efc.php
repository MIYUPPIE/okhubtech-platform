<?php

/*
|--------------------------------------------------------------------------
| Engineering Family Challenge (EFC Nigeria)
|--------------------------------------------------------------------------
|
| Every rule of the competition that is the same for every edition lives
| here. Per-edition thresholds are copied onto the edition record when it
| is created, so changing this file never changes a running competition.
| The design rationale is in docs/engineering-family-challenge.md.
|
*/

return [

    'admin_token' => env('EFC_ADMIN_TOKEN'),

    /*
    | The four cadres of the engineering family, as COREN registers them.
    | Team order: one of each, no cadre ranks above another.
    */
    'cadres' => [
        'engineer' => [
            'label' => 'Engineer',
            'responsibility' => 'Design and analysis',
            'owns' => 'Engineering calculations, system design, drawings, load and safety analysis.',
        ],
        'technologist' => [
            'label' => 'Technologist',
            'responsibility' => 'Technology integration',
            'owns' => 'Sensors, controllers, software, connectivity and system integration.',
        ],
        'technician' => [
            'label' => 'Technician',
            'responsibility' => 'Installation and testing',
            'owns' => 'Wiring, installation, calibration, test procedures and fault finding.',
        ],
        'craftsman' => [
            'label' => 'Craftsman',
            'responsibility' => 'Fabrication and assembly',
            'owns' => 'Fabrication, machining, welding, carpentry, finishing and assembly.',
        ],
    ],

    /*
    | The programme a student is on decides their cadre. A student cannot
    | pick a cadre their programme does not lead to.
    */
    'programmes' => [
        'beng' => [
            'label' => 'B.Eng / B.Sc Engineering',
            'cadre' => 'engineer',
            'institution_types' => ['university'],
        ],
        'btech' => [
            'label' => 'B.Tech (Engineering Technology)',
            'cadre' => 'technologist',
            'institution_types' => ['university', 'polytechnic'],
        ],
        'hnd' => [
            'label' => 'Higher National Diploma (HND)',
            'cadre' => 'technologist',
            'institution_types' => ['polytechnic', 'monotechnic'],
        ],
        'nd' => [
            'label' => 'National Diploma (ND)',
            'cadre' => 'technician',
            'institution_types' => ['polytechnic', 'monotechnic'],
        ],
        'ntc' => [
            'label' => 'National Technical Certificate (NTC)',
            'cadre' => 'craftsman',
            'institution_types' => ['technical_college'],
        ],
        'antc' => [
            'label' => 'Advanced National Technical Certificate (ANTC)',
            'cadre' => 'craftsman',
            'institution_types' => ['technical_college'],
        ],
        'nsq' => [
            'label' => 'National Skills Qualification (NSQ)',
            'cadre' => 'craftsman',
            'institution_types' => ['vocational_enterprise_institution', 'skills_centre', 'technical_college'],
        ],
        'trade_test' => [
            'label' => 'Trade Test (Grade I-III)',
            'cadre' => 'craftsman',
            'institution_types' => ['skills_centre', 'workshop'],
        ],
        'apprenticeship' => [
            'label' => 'Registered apprenticeship',
            'cadre' => 'craftsman',
            'institution_types' => ['workshop', 'skills_centre'],
        ],
    ],

    'institution_types' => [
        'university' => 'University',
        'polytechnic' => 'Polytechnic',
        'monotechnic' => 'Monotechnic',
        'technical_college' => 'Technical college',
        'vocational_enterprise_institution' => 'Vocational enterprise institution (VEI)',
        'skills_centre' => 'Skills acquisition centre',
        'workshop' => 'Workshop (apprenticeship)',
    ],

    /*
    | "Students learning one of the four fields": currently enrolled,
    | finished within the last year, or a registered apprentice.
    */
    'study_statuses' => [
        'current_student' => 'Currently enrolled',
        'recent_graduate' => 'Completed within the last 12 months',
        'apprentice' => 'Registered apprentice (craftsman only)',
    ],

    'contribution_categories' => [
        'design' => 'Design and drawings',
        'analysis' => 'Calculations and analysis',
        'integration' => 'Electronics and integration',
        'software' => 'Software and firmware',
        'wiring' => 'Wiring and installation',
        'testing' => 'Testing and calibration',
        'fabrication' => 'Fabrication and machining',
        'assembly' => 'Assembly and finishing',
        'procurement' => 'Sourcing and costing',
        'documentation' => 'Documentation and reporting',
    ],

    /*
    | Judging rubric. Weights add up to 100. Judges score each criterion
    | 0-10. Collaboration blends the judges' view with the measured
    | contribution balance (see collaboration_blend).
    */
    'rubric' => [
        'functionality' => [
            'label' => 'Practical functionality',
            'weight' => 25,
            'guide' => 'Does it work, live, on the stated problem? A simple machine that works beats a beautiful one that does not.',
        ],
        'innovation' => [
            'label' => 'Problem-solving and innovation',
            'weight' => 20,
            'guide' => 'How well the solution fits the real problem and the users who have it.',
        ],
        'technical_quality' => [
            'label' => 'Technical quality and safety',
            'weight' => 15,
            'guide' => 'Build quality, wiring standard, guarding, electrical and mechanical safety.',
        ],
        'collaboration' => [
            'label' => 'Collaboration across the four cadres',
            'weight' => 20,
            'guide' => 'Did every cadre shape the result? Judge from the individual vivas and the team demo.',
        ],
        'affordability' => [
            'label' => 'Affordability and local content',
            'weight' => 10,
            'guide' => 'Cost against budget, locally fabricated and locally sourced parts.',
        ],
        'scalability' => [
            'label' => 'Scalability and commercial potential',
            'weight' => 10,
            'guide' => 'Could a small Nigerian business build, sell, maintain and repair it?',
        ],
    ],

    /*
    | The collaboration criterion: half judges' score, half measured
    | balance. Balance = 4 x the smallest member share of verified hours,
    | capped at 1. A team is only as strong as its least-included member.
    */
    'collaboration_blend' => [
        'judges' => 0.5,
        'balance' => 0.5,
    ],

    /*
    | Build-phase milestones. Every one is required and reviewed by the
    | organisers. Each lists what every cadre contributes to it.
    */
    'milestones' => [
        [
            'key' => 'design_review',
            'title' => 'Concept and design review',
            'due_week' => 2,
            'inputs' => [
                'engineer' => 'Concept sketches, key calculations, system diagram',
                'technologist' => 'Control and sensing architecture, component shortlist',
                'technician' => 'Installation approach and initial test plan',
                'craftsman' => 'Fabrication method, materials and workshop plan',
            ],
        ],
        [
            'key' => 'build_plan',
            'title' => 'Bill of materials and build plan',
            'due_week' => 3,
            'inputs' => [
                'engineer' => 'Final drawings and safety assessment',
                'technologist' => 'Integration plan and software outline',
                'technician' => 'Wiring diagram and test procedures',
                'craftsman' => 'Cut list, jigs and fabrication schedule',
            ],
        ],
        [
            'key' => 'mid_build',
            'title' => 'Mid-build demonstration',
            'due_week' => 5,
            'inputs' => [
                'engineer' => 'Design changes and why',
                'technologist' => 'Working subsystem (sensing or control)',
                'technician' => 'Subsystem test results',
                'craftsman' => 'Frame or enclosure fabricated',
            ],
        ],
        [
            'key' => 'test_log',
            'title' => 'Functional test log',
            'due_week' => 7,
            'inputs' => [
                'engineer' => 'Results against design targets',
                'technologist' => 'Integration and software test results',
                'technician' => 'Calibration records and safety checklist',
                'craftsman' => 'Finish, fit and durability checks',
            ],
        ],
    ],

    /*
    | Defaults copied onto each new edition.
    */
    'defaults' => [
        'min_age' => 15,
        'max_age' => 35,
        'guardian_consent_under' => 18,
        'min_distinct_institutions' => 2,
        'min_verified_contributions' => 3,
        'max_hours_per_contribution' => 12,
        'viva_pass_mark' => 5.0,
        'min_judges_per_team' => 3,
    ],

    'awards' => [
        'first_place' => 'First Place',
        'second_place' => 'Second Place',
        'third_place' => 'Third Place',
        'engineering_family' => 'Engineering Family Award',
        'best_local_content' => 'Best Affordability and Local Content',
        'outstanding_engineer' => 'Outstanding Engineer',
        'outstanding_technologist' => 'Outstanding Technologist',
        'outstanding_technician' => 'Outstanding Technician',
        'outstanding_craftsman' => 'Outstanding Craftsman',
    ],

    'charter_version' => '2027.1',

    'charter' => [
        'Every member is an equal partner. No cadre directs another.',
        'The team owns the innovation jointly, in equal shares, unless all four members later agree otherwise in writing.',
        'Every member logs their own work and verifies teammates\' logs honestly.',
        'Every member explains and demonstrates their own contribution to the judges.',
        'Safety rules at the build hub are followed at all times.',
    ],
];
