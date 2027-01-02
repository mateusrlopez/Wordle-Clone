import { notFound } from 'next/navigation';
import { isLanguage } from '@/i18n/model/languages';
import { Opening } from '@/play/components/opening';

export default async function GamePage({ params }: PageProps<'/[language]'>) {
    const { language } = await params;
    if (!isLanguage(language)) notFound();
    return <Opening language={language} />;
}
