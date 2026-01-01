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

async function uploadPhoto(
    store: ReturnType<typeof getStore>,
    file: File,
    submissionId: string,
    photoType: string
): Promise<string> {
    const extension = file.name.split('.').pop() || 'jpg';
    const key = `photos/${submissionId}/${photoType}.${extension}`;
    const arrayBuffer = await file.arrayBuffer();
    await store.set(key, new Uint8Array(arrayBuffer), {
        metadata: {
            contentType: file.type,
            originalName: file.name,
            submissionId,
            photoType,
        }
    });
    return key;
}

function formatEmailBody(data: SubmissionData, frontPhotoUrl: string, crawlspacePhotoUrl: string): string {
    return `
New Moisture Crew Intake Submission
====================================

Submission ID: ${data.id}
Submitted: ${new Date(data.timestamp).toLocaleString()}

PROPERTY INFORMATION
--------------------
Homeowner Name: ${data.homeownerName}
Property Address: ${data.propertyAddress}
Phone: ${data.phone}
Email: ${data.email}

CONFIRMATION
------------
Confirmed Homeowner: ${data.confirmedHomeowner}
Confirmed Crawlspace Present: ${data.confirmedCrawlspace}

SCHEDULING & INTEREST
---------------------
Best Time for Inspection: ${data.bestTime}
Interest Level: ${data.interestLevel}

PRIMARY CONCERNS
----------------
${data.primaryConcerns.length > 0 ? data.primaryConcerns.join('\n') : 'None selected'}

NOTES
-----
${data.notes || 'No additional notes'}

REP INFORMATION
---------------
Rep Name: ${data.repName}
Date of Visit: ${data.visitDate}
Gift Requested: ${data.giftRequested}

PHOTOS
------
Front of Home: ${frontPhotoUrl}
Crawlspace Access/Vents: ${crawlspacePhotoUrl}

---
This submission has been stored in the Moisture Crew database.
    `.trim();
}

export default async (req: Request, context: Context) => {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const formData = await req.formData();

        const submissionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const timestamp = new Date().toISOString();

        const store = getStore('moisture-crew-submissions');

        const frontPhoto = formData.get('frontPhoto') as File;
        const crawlspacePhoto = formData.get('crawlspacePhoto') as File;

        if (!frontPhoto || frontPhoto.size === 0) {
            return new Response(JSON.stringify({ error: 'Front photo is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (!crawlspacePhoto || crawlspacePhoto.size === 0) {
            return new Response(JSON.stringify({ error: 'Crawlspace photo is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const frontPhotoKey = await uploadPhoto(store, frontPhoto, submissionId, 'front');
        const crawlspacePhotoKey = await uploadPhoto(store, crawlspacePhoto, submissionId, 'crawlspace');

        let primaryConcerns: string[] = [];
        try {
            const concernsJson = formData.get('primaryConcerns') as string;
            if (concernsJson) {
                primaryConcerns = JSON.parse(concernsJson);
            }
        } catch {
            primaryConcerns = [];
        }

        const submissionData: SubmissionData = {
            id: submissionId,
            timestamp,
            homeownerName: formData.get('homeownerName') as string || '',
            propertyAddress: formData.get('propertyAddress') as string || '',
            phone: formData.get('phone') as string || '',
            email: formData.get('email') as string || '',
            confirmedHomeowner: formData.get('confirmedHomeowner') as string || '',
            confirmedCrawlspace: formData.get('confirmedCrawlspace') as string || '',
            bestTime: formData.get('bestTime') as string || '',
            interestLevel: formData.get('interestLevel') as string || '',
            primaryConcerns,
            notes: formData.get('notes') as string || '',
            repName: formData.get('repName') as string || '',
            visitDate: formData.get('visitDate') as string || '',
            giftRequested: formData.get('giftRequested') as string || '',
            frontPhotoKey,
            crawlspacePhotoKey,
        };

        await store.setJSON(`submissions/${submissionId}`, submissionData);

        const indexKey = 'submissions/_index';
        let existingIndex: string[] = [];
        try {
            existingIndex = await store.get(indexKey, { type: 'json' }) || [];
        } catch {
            existingIndex = [];
        }
        existingIndex.push(submissionId);
        await store.setJSON(indexKey, existingIndex);

        const notificationEmail = Netlify.env.get('NOTIFICATION_EMAIL');
        if (notificationEmail) {
            const siteUrl = Netlify.env.get('URL') || context.site.url || '';
            const frontPhotoUrl = `${siteUrl}/.netlify/functions/crew-photo?key=${encodeURIComponent(frontPhotoKey)}`;
            const crawlspacePhotoUrl = `${siteUrl}/.netlify/functions/crew-photo?key=${encodeURIComponent(crawlspacePhotoKey)}`;

            const emailBody = formatEmailBody(submissionData, frontPhotoUrl, crawlspacePhotoUrl);

            console.log('Email notification would be sent to:', notificationEmail);
            console.log('Email body:', emailBody);
        }

        return new Response(JSON.stringify({
            success: true,
            submissionId,
            message: 'Submission received successfully'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Submission error:', error);
        return new Response(JSON.stringify({
            error: 'Failed to process submission',
            details: error instanceof Error ? error.message : 'Unknown error'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const config: Config = {
    path: "/api/crew-submission"
};
