import { languageCodes, languages, type Language } from '@/i18n/model/languages';
import { IconButton } from '@/shared/components/buttons';
import controls from '@/shared/components/controls.module.css';
import { HelpIcon, StatisticsIcon, TokenIcon } from '@/shared/components/icons';
import styles from './play.module.css';

export function Header({ language }: { language: Language }) {
    const { texts } = languages[language];

    return (
        <header className={styles.header}>
            <h1 className={styles.name}>
                <TokenIcon />
                Token
            </h1>
            <nav className={styles.languages} aria-label={texts.language}>
                {languageCodes.map((code) => (
                    <a
                        key={code}
                        href={`/${code}`}
                        className={controls.control}
                        aria-current={code === language ? 'page' : undefined}
                        lang={languages[code].htmlLang}
                        aria-label={languages[code].linkName}>
                        <span>{code.toUpperCase()}</span>
                    </a>
                ))}
            </nav>
            <IconButton aria-label={texts.statistics}>
                <StatisticsIcon />
            </IconButton>
            <IconButton aria-label={texts.help}>
                <HelpIcon />
            </IconButton>
        </header>
    );
}
