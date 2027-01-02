import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLanguage } from '@/i18n/model/languages';
import { Examples } from '@/play/components/examples';

export const metadata: Metadata = { robots: { index: false } };

export default async function ExamplesPage({ params }: PageProps<'/[language]/examples'>) {
    const { language } = await params;
    if (!isLanguage(language)) notFound();
    return <Examples language={language} />;
}
