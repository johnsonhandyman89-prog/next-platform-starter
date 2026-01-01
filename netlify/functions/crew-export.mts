import type { Context, Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

interface SubmissionData {
    id: string;
    timestamp: string;
    homeownerName: string;
    propertyAddress: string;
    phone: string;
    email: string;
    confirmedHomeowner: string;
    confirmedCrawlspace: string;
    bestTime: string;
    interestLevel: string;
    primaryConcerns: string[];
    notes: string;
    repName: string;
    visitDate: string;
    giftRequested: string;
    frontPhotoKey: string;
    crawlspacePhotoKey: string;
}

function escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

export default async (req: Request, context: Context) => {
    const authToken = Netlify.env.get('CREW_EXPORT_TOKEN');
    if (authToken) {
        const url = new URL(req.url);
        const providedToken = url.searchParams.get('token');
        if (providedToken !== authToken) {
            return new Response('Unauthorized', { status: 401 });
        }
    }

    try {
        const store = getStore('moisture-crew-submissions');
        const siteUrl = Netlify.env.get('URL') || context.site.url || '';

        const indexKey = 'submissions/_index';
        let submissionIds: string[] = [];
        try {
            submissionIds = await store.get(indexKey, { type: 'json' }) || [];
        } catch {
            submissionIds = [];
        }

        if (submissionIds.length === 0) {
            return new Response('No submissions found', {
                status: 200,
                headers: { 'Content-Type': 'text/plain' }
            });
        }

        const headers = [
            'Submission ID',
            'Timestamp',
            'Homeowner Name',
            'Property Address',
            'Phone',
            'Email',
            'Confirmed Homeowner',
            'Confirmed Crawlspace',
            'Best Time',
            'Interest Level',
            'Primary Concerns',
            'Notes',
            'Rep Name',
            'Visit Date',
            'Gift Requested',
            'Front Photo URL',
            'Crawlspace Photo URL'
        ];

        const rows: string[][] = [headers];

        for (const submissionId of submissionIds) {
            try {
                const submission: SubmissionData | null = await store.get(
                    `submissions/${submissionId}`,
                    { type: 'json' }
                );

                if (submission) {
                    const frontPhotoUrl = `${siteUrl}/.netlify/functions/crew-photo?key=${encodeURIComponent(submission.frontPhotoKey)}`;
                    const crawlspacePhotoUrl = `${siteUrl}/.netlify/functions/crew-photo?key=${encodeURIComponent(submission.crawlspacePhotoKey)}`;

                    rows.push([
                        submission.id,
                        submission.timestamp,
                        submission.homeownerName,
                        submission.propertyAddress,
                        submission.phone,
                        submission.email,
                        submission.confirmedHomeowner,
                        submission.confirmedCrawlspace,
                        submission.bestTime,
                        submission.interestLevel,
                        submission.primaryConcerns.join('; '),
                        submission.notes,
                        submission.repName,
                        submission.visitDate,
                        submission.giftRequested,
                        frontPhotoUrl,
                        crawlspacePhotoUrl
                    ]);
                }
            } catch (err) {
                console.error(`Error fetching submission ${submissionId}:`, err);
            }
        }

        const csv = rows.map(row => row.map(escapeCSV).join(',')).join('\n');

        return new Response(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="moisture-crew-submissions-${new Date().toISOString().split('T')[0]}.csv"`,
            }
        });

    } catch (error) {
        console.error('Export error:', error);
        return new Response('Error exporting submissions', { status: 500 });
    }
};

export const config: Config = {
    path: "/api/crew-export"
};
