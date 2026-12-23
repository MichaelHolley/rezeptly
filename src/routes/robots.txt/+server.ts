import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => {
	const robots = `User-agent: *
Allow: /

Sitemap: ${url.origin}/sitemap.xml
`;

	return new Response(robots, { headers: { 'Content-Type': 'text/plain' } });
};
