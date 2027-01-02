import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { isLanguage, languageCodes, languages } from '@/i18n/model/languages';

import { icons } from '../icons';
import '@/shared/components/theme.css';

const bricolage = localFont({
    src: '../fonts/bricolage-grotesque.woff2',
    weight: '500 800',
    variable: '--token-font',
});

export const dynamicParams = false;

export function generateStaticParams() {
    return languageCodes.map((language) => ({ language }));
}

export async function generateMetadata({ params }: LayoutProps<'/[language]'>): Promise<Metadata> {
    const { language } = await params;
    return isLanguage(language) ? { title: languages[language].texts.pageTitle, icons } : {};
}

export default async function LanguageLayout({ children, params }: LayoutProps<'/[language]'>) {
    const { language } = await params;
    if (!isLanguage(language)) notFound();
    return (
        <html lang={languages[language].htmlLang}>
            <body className={`${bricolage.variable} token`}>{children}</body>
        </html>
    );
}
