<?php

namespace App\Mail;

use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RecoveryCompleteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $donor
    ) {
        try {
            $rendered = view('emails.recovery_complete', [
                'donor' => $this->donor,
            ])->render();

            EmailLog::create([
                'to_email' => $this->donor->email,
                'subject'  => '🎉 Congratulations! You are eligible to donate blood again — BloodConnect',
                'body'     => $rendered,
            ]);
        } catch (\Throwable $e) {}
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '🎉 Congratulations! You are eligible to donate blood again — BloodConnect'
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.recovery_complete',
            with: [
                'donor' => $this->donor,
            ]
        );
    }

    public function build()
    {
        try {
            $rendered = view('emails.recovery_complete', [
                'donor' => $this->donor,
            ])->render();

            EmailLog::create([
                'to_email' => $this->donor->email,
                'subject'  => '🎉 Congratulations! You are eligible to donate blood again — BloodConnect',
                'body'     => $rendered,
            ]);
        } catch (\Throwable $e) {}

        return $this;
    }
}
