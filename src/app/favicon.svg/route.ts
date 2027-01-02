export const dynamic = 'force-static';

export function GET() {
    return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#4a2338"/><g transform="translate(16 16) scale(.74) translate(-16 -16)"><g transform="rotate(-9 16 16)"><rect x="3" y="4.6" width="26" height="25.4" rx="6" fill="#b87413"/><rect x="3" y="1.8" width="26" height="25.4" rx="6" fill="#ffb84d"/><path d="M8.6 7.4h14.8v4.5h-5.1v10.2h-4.6V11.9H8.6z" fill="#402400"/></g></g></svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
    );
}
