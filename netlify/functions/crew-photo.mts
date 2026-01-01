import type { Context, Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

export default async (req: Request, context: Context) => {
    const url = new URL(req.url);
    const key = url.searchParams.get('key');

    if (!key) {
        return new Response('Missing photo key', { status: 400 });
    }

    try {
        const store = getStore('moisture-crew-submissions');
        const result = await store.getWithMetadata(key, { type: 'arrayBuffer' });

        if (!result) {
            return new Response('Photo not found', { status: 404 });
        }

        const { data, metadata } = result;
        const contentType = (metadata as { contentType?: string })?.contentType || 'image/jpeg';

        return new Response(data, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'private, max-age=3600',
            }
        });
    } catch (error) {
        console.error('Error retrieving photo:', error);
        return new Response('Error retrieving photo', { status: 500 });
    }
};

export const config: Config = {
    path: "/.netlify/functions/crew-photo"
};
