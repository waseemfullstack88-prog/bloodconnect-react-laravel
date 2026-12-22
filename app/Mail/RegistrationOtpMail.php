<?php

namespace App\Mail;

use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;
use Illuminate\Queue\SerializesModels;

class RegistrationOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $otp
    ) {
        try {
            $rendered = view('emails.registration_otp', [
                'user' => $this->user,
                'name' => $this->user->name,
                'otp'  => $this->otp,
            ])->render();

            EmailLog::create([
                'to_email' => $this->user->email,
                'subject'  => 'Verify Your BloodConnect Account - Registration Code',
                'body'     => $rendered,
            ]);
        } catch (\Throwable $e) {}
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Verify Your BloodConnect Account - Registration Code'
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.registration_otp',
            text: 'emails.registration_otp_plain',
            with: [
                'user' => $this->user,
                'name' => $this->user->name,
                'otp'  => $this->otp,
            ]
        );
    }

    public function headers(): Headers
    {
        return new Headers(
            text: [
                'X-Auto-Response-Suppress' => 'All',
                'Auto-Submitted'           => 'auto-generated',
            ],
        );
    }
}
