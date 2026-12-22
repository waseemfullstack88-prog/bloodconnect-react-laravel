<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BloodRequest;
use App\Models\Donation;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminReportController extends Controller
{
    /**
     * Download secure CSV reports with date filtering and formula injection mitigation.
     */
    public function download(Request $request): StreamedResponse
    {
        $type = $request->query('type', 'donors'); // donors, recipients, requests, donations
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        $filename = "bloodconnect_{$type}_report_" . now()->format('Y-m-d_His') . ".csv";

        $headers = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0',
        ];

        $callback = function () use ($type, $startDate, $endDate) {
            $handle = fopen('php://output', 'w');
            // Write UTF-8 BOM for proper Excel encoding
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

            switch ($type) {
                case 'donors':
                    $this->exportDonors($handle, $startDate, $endDate);
                    break;
                case 'recipients':
                    $this->exportRecipients($handle, $startDate, $endDate);
                    break;
                case 'requests':
                    $this->exportRequests($handle, $startDate, $endDate);
                    break;
                case 'donations':
                    $this->exportDonations($handle, $startDate, $endDate);
                    break;
                default:
                    fputcsv($handle, ['Error', 'Invalid report type requested']);
            }

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    private function exportDonors($handle, $startDate, $endDate): void
    {
        fputcsv($handle, ['ID', 'Name', 'Email', 'Blood Group', 'Phone', 'WhatsApp', 'CNIC', 'City', 'Status', 'Last Donation Date', 'Eligibility', 'Registered At']);

        $query = User::where('role', 'donor');
        if ($startDate) $query->whereDate('created_at', '>=', $startDate);
        if ($endDate) $query->whereDate('created_at', '<=', $endDate);

        $query->chunk(200, function ($users) use ($handle) {
            foreach ($users as $u) {
                fputcsv($handle, array_map([$this, 'sanitizeCsvCell'], [
                    $u->id,
                    $u->name,
                    $u->email,
                    $u->blood_group,
                    $u->phone,
                    $u->whatsapp_number,
                    $u->cnic,
                    $u->city,
                    $u->is_active ? 'Active' : 'Deactivated',
                    $u->last_donation_date?->format('Y-m-d') ?: 'Never',
                    $u->is_eligible ? 'Eligible' : "Resting ({$u->days_until_eligible} days left)",
                    $u->created_at->format('Y-m-d H:i:s'),
                ]));
            }
        });
    }

    private function exportRecipients($handle, $startDate, $endDate): void
    {
        fputcsv($handle, ['ID', 'Name', 'Email', 'Blood Group', 'Phone', 'WhatsApp', 'CNIC', 'City', 'Needs Blood For', 'Willing to Donate', 'Registered At']);

        $query = User::where('role', 'recipient');
        if ($startDate) $query->whereDate('created_at', '>=', $startDate);
        if ($endDate) $query->whereDate('created_at', '<=', $endDate);

        $query->chunk(200, function ($users) use ($handle) {
            foreach ($users as $u) {
                fputcsv($handle, array_map([$this, 'sanitizeCsvCell'], [
                    $u->id,
                    $u->name,
                    $u->email,
                    $u->blood_group,
                    $u->phone,
                    $u->whatsapp_number,
                    $u->cnic,
                    $u->city,
                    $u->needs_blood_for,
                    $u->willing_to_donate ? 'Yes' : 'No',
                    $u->created_at->format('Y-m-d H:i:s'),
                ]));
            }
        });
    }

    private function exportRequests($handle, $startDate, $endDate): void
    {
        fputcsv($handle, ['ID', 'Requester Name', 'Requester Phone', 'Patient Name', 'Patient CNIC', 'Blood Group', 'Units Needed', 'Hospital Location', 'Urgency', 'Status', 'Requested At']);

        $query = BloodRequest::with('user');
        if ($startDate) $query->whereDate('created_at', '>=', $startDate);
        if ($endDate) $query->whereDate('created_at', '<=', $endDate);

        $query->chunk(200, function ($requests) use ($handle) {
            foreach ($requests as $r) {
                fputcsv($handle, array_map([$this, 'sanitizeCsvCell'], [
                    $r->id,
                    $r->user?->name ?: 'N/A',
                    $r->user?->phone ?: 'N/A',
                    $r->patient_name,
                    $r->patient_cnic,
                    $r->blood_group,
                    $r->units,
                    $r->hospital_location,
                    $r->urgency_level,
                    $r->status,
                    $r->created_at->format('Y-m-d H:i:s'),
                ]));
            }
        });
    }

    private function exportDonations($handle, $startDate, $endDate): void
    {
        fputcsv($handle, ['ID', 'Donor Name', 'Donor Blood Group', 'Donor Phone', 'Recipient Name', 'Units', 'Donation Date', 'Status', 'Notes']);

        $query = Donation::with(['donor', 'recipient']);
        if ($startDate) $query->whereDate('donation_date', '>=', $startDate);
        if ($endDate) $query->whereDate('donation_date', '<=', $endDate);

        $query->chunk(200, function ($donations) use ($handle) {
            foreach ($donations as $d) {
                fputcsv($handle, array_map([$this, 'sanitizeCsvCell'], [
                    $d->id,
                    $d->donor?->name ?: 'N/A',
                    $d->blood_group,
                    $d->donor?->phone ?: 'N/A',
                    $d->recipient?->name ?: 'Direct Drive / General',
                    $d->units,
                    $d->donation_date?->format('Y-m-d') ?: 'N/A',
                    $d->status,
                    $d->notes ?: '',
                ]));
            }
        });
    }

    /**
     * Sanitize cell against CSV Formula Injection.
     * Prevents cells starting with =, +, -, @, \t, \r from being interpreted as formulas.
     */
    private function sanitizeCsvCell(mixed $value): string
    {
        if (is_null($value)) {
            return '';
        }

        $str = (string) $value;
        if ($str === '') {
            return '';
        }

        // If string starts with any formula indicator, prefix with a single quote
        $firstChar = substr($str, 0, 1);
        if (in_array($firstChar, ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $str;
        }

        return $str;
    }
}
