import { Board } from '@/game/components/board';
import { Keyboard } from '@/game/components/keyboard';
import type { Language } from '@/i18n/model/languages';
import { Header } from './header';
import styles from './play.module.css';

export function Opening({ language }: { language: Language }) {
    return (
        <div className={styles.game}>
            <Header language={language} />
            <main className={styles.playArea}>
                <div className={styles.middle}>
                    <div className={styles.message} />
                    <Board language={language} draft="" />
                </div>
                <Keyboard language={language} state="disabled" />
            </main>
        </div>
    );
}
