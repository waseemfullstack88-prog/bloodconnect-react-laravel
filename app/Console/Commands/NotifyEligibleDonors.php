<?php

namespace App\Console\Commands;

use App\Mail\RecoveryCompleteMail;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotifyEligibleDonors extends Command
{
    protected $signature = 'donors:notify-eligible';

    protected $description = 'Find all donors whose 90-day recovery rest has completed and notify them via email that they are eligible to save lives again.';

    public function handle(): int
    {
        $eligibleDonors = User::where(function ($query) {
                $query->where('role', 'donor')
                      ->orWhere(function ($q) {
                          $q->where('role', 'recipient')
                            ->where('willing_to_donate', true);
                      });
            })
            ->whereNotNull('last_donation_date')
            ->where('last_donation_date', '<=', now()->subDays(90))
            ->where('recovery_notified', false)
            ->get();

        $this->info("Found " . $eligibleDonors->count() . " eligible donors to notify.");

        foreach ($eligibleDonors as $donor) {
            try {
                Mail::to($donor->email)->send(new RecoveryCompleteMail($donor));

                $donor->recovery_notified = true;
                $donor->save();

                $this->info("Notified donor: {$donor->name} ({$donor->email})");
            } catch (\Throwable $e) {
                $this->error("Failed to notify donor {$donor->id}: " . $e->getMessage());
                Log::warning("NotifyEligibleDonors: email to donor {$donor->id} failed: " . $e->getMessage());
            }
        }

        $this->info("Done notifying eligible donors.");
        return Command::SUCCESS;
    }
}
