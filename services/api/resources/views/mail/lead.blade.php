{{-- Plain-text email: values are not HTML-escaped, so an apostrophe stays an apostrophe. --}}
{!! $lead->kindLabel() !!} from the website ({!! $lead->ref !!})

Name:   {!! $lead->name !!}
Phone:  {!! $lead->phone !!}
Email:  {!! $lead->email ?? 'not given' !!}
Page:   {!! $lead->source_page !!}
@foreach ($lead->detailRows() as $label => $value)
{!! $label !!}: {!! $value !!}
@endforeach
@if ($lead->kitLines() !== [])

@foreach ($lead->kitLines() as $line)
{!! $line !!}
@endforeach
{!! $lead->kitTotalLine() !!}
Prices are from the published catalogue at the time of the order.
@endif
@if ($lead->message)

{!! $lead->message !!}
@endif

The visitor was sent on to WhatsApp with this reference, so expect a chat quoting {!! $lead->ref !!}.
@if ($lead->whatsappUrl())
Message them on WhatsApp: {!! $lead->whatsappUrl() !!}
@endif
Open it in the admin: {!! $adminUrl !!}
