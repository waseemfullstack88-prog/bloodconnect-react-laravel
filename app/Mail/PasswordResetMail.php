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

class PasswordResetMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $token
    ) {
        try {
            $resetUrl = url('/reset-password?token=' . $this->token . '&email=' . urlencode($this->user->email));
            $rendered = view('emails.password-reset', [
                'user'     => $this->user,
                'name'     => $this->user->name,
                'role'     => $this->user->role,
                'resetUrl' => $resetUrl,
                'token'    => $this->token,
            ])->render();

            EmailLog::create([
                'to_email' => $this->user->email,
                'subject'  => 'Reset Password Notification — BloodConnect',
                'body'     => $rendered,
            ]);
        } catch (\Throwable $e) {}
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Reset Password Notification — BloodConnect'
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

    public function content(): Content
    {
        $resetUrl = url('/reset-password?token=' . $this->token . '&email=' . urlencode($this->user->email));

        return new Content(
            view: 'emails.password-reset',
            with: [
                'user'     => $this->user,
                'name'     => $this->user->name,
                'role'     => $this->user->role,
                'resetUrl' => $resetUrl,
                'token'    => $this->token,
            ]
        );
    }

    public function build()
    {
        try {
            $resetUrl = url('/reset-password?token=' . $this->token . '&email=' . urlencode($this->user->email));
            $rendered = view('emails.password-reset', [
                'user'     => $this->user,
                'resetUrl' => $resetUrl,
                'token'    => $this->token,
            ])->render();

            EmailLog::create([
                'to_email' => $this->user->email,
                'subject'  => 'Reset Password Notification — BloodConnect',
                'body'     => $rendered,
            ]);
        } catch (\Throwable $e) {}

        return $this;
    }
}
