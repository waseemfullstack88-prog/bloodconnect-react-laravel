<?php

namespace App\Mail;

use App\Models\BloodRequest;
use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BloodRequestAlertMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $donor,
        public BloodRequest $bloodRequest
    ) {
        try {
            $urgency = $this->bloodRequest->urgency_level ?: 'Normal';
            $urgencyBg = match ($urgency) {
                'Critical' => '#E63946',
                'High'     => '#f4a261',
                default    => '#2a9d8f',
            };

            $rendered = view('emails.blood_request_alert', [
                'donor'        => $this->donor,
                'bloodRequest' => $this->bloodRequest,
                'requester'    => $this->bloodRequest->user,
                'urgencyLabel' => $urgency,
                'urgencyBg'    => $urgencyBg,
            ])->render();

            EmailLog::create([
                'to_email' => $this->donor->email,
                'subject'  => '🚨 URGENT: Blood Needed (' . $this->bloodRequest->blood_group . ') — BloodConnect',
                'body'     => $rendered,
            ]);
        } catch (\Throwable $e) {}
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '🚨 URGENT: Blood Needed (' . $this->bloodRequest->blood_group . ') — BloodConnect'
        );
    }

    public function content(): Content
    {
        $urgency = $this->bloodRequest->urgency_level ?: 'Normal';
        $urgencyBg = match ($urgency) {
            'Critical' => '#E63946',
            'High'     => '#f4a261',
            default    => '#2a9d8f',
        };

        return new Content(
            view: 'emails.blood_request_alert',
            with: [
                'donor'        => $this->donor,
                'bloodRequest' => $this->bloodRequest,
                'requester'    => $this->bloodRequest->user,
                'urgencyLabel' => $urgency,
                'urgencyBg'    => $urgencyBg,
            ]
        );
    }
}
