import type { Metadata } from 'next';
import { icons } from '../icons';

export const metadata: Metadata = { title: 'Token', icons };

export default function HomeLayout({ children }: LayoutProps<'/'>) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
