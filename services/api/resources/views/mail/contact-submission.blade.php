New message from the website ({{ $s->reference() }})

Name:         {{ $s->name }}
Email:        {{ $s->email }}
Phone:        {{ $s->phone ?? 'not given' }}
Organisation: {{ $s->organization ?? 'not given' }}
Interest:     {{ $s->interest }}
Source:       {{ $s->source }}

{{ $s->message }}

Reply to this email to answer {{ $s->name }} directly.
Open it in the admin: {{ $adminUrl }}
