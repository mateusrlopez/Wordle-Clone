import type { Game } from '@/game/model/game';
import { keyMarks } from '@/game/model/key-marks';
import { markGuess } from '@/game/model/mark-guess';
import { Board } from '@/game/components/board';
import { Keyboard } from '@/game/components/keyboard';
import { languages, type Language } from '@/i18n/model/languages';
import { MainButton } from '@/shared/components/buttons';
import { withoutAccents } from '@/words/model/lookup';
import { DialogExample } from './dialog-example';
import { Header } from './header';
import styles from './play.module.css';

const examples = {
    pt: {
        heading: 'Exemplos',
        boards: ['Tabuleiro inicial', 'Tabuleiro em andamento', 'Tabuleiro final'],
        keyboards: ['Teclado inicial', 'Teclado com marcas', 'Teclado aguardando resposta'],
        button: 'Botão principal',
        short: 'Janela curta',
        tall: 'Janela longa',
        draft: 'PLU',
        guesses: ['ÁUDIO', 'LÁPIS', 'PLACA', 'PLUMA'],
    },
    en: {
        heading: 'Examples',
        boards: ['Opening board', 'Board in progress', 'Finished board'],
        keyboards: ['Unused keyboard', 'Marked keyboard', 'Keyboard waiting for a reply'],
        button: 'Main button',
        short: 'Short window',
        tall: 'Tall window',
        draft: 'PLA',
        guesses: ['AUDIO', 'LAPEL', 'PLACE', 'PLANT'],
    },
};

export function Examples({ language }: { language: Language }) {
    const example = examples[language];
    const { texts } = languages[language];
    const answer = withoutAccents(example.guesses[3]);
    const guesses: Game = example.guesses.map((spelling) => ({
        spelling,
        marks: markGuess(withoutAccents(spelling), answer),
    }));
    const played = guesses.slice(0, 3);
    const marks = keyMarks(played, withoutAccents);

    return (
        <div className={styles.examples}>
            <Header language={language} />
            <main aria-label={example.heading}>
                <section aria-label={example.boards[0]}>
                    <h2>{example.boards[0]}</h2>
                    <Board language={language} draft="" />
                </section>
                <section aria-label={example.boards[1]}>
                    <h2>{example.boards[1]}</h2>
                    <Board language={language} guesses={played} draft={example.draft} />
                </section>
                <section aria-label={example.boards[2]}>
                    <h2>{example.boards[2]}</h2>
                    <Board language={language} guesses={guesses} />
                </section>
                {example.keyboards.map((title, index) => (
                    <section key={title} aria-label={title} className={styles.keyboardExample}>
                        <h2>{title}</h2>
                        <Keyboard
                            language={language}
                            marks={index ? marks : undefined}
                            state={index === 2 ? 'waiting' : 'ready'}
                        />
                    </section>
                ))}
                <section aria-label={example.button}>
                    <h2>{example.button}</h2>
                    <MainButton>{texts.share}</MainButton>
                </section>
                <section aria-label={example.short}>
                    <h2>{example.short}</h2>
                    <DialogExample title={example.short} closeLabel={texts.close}>
                        <MainButton>{texts.share}</MainButton>
                    </DialogExample>
                </section>
                <section aria-label={example.tall}>
                    <h2>{example.tall}</h2>
                    <DialogExample title={example.tall} closeLabel={texts.close}>
                        <div className={styles.dialogBoards}>
                            <Board language={language} draft="" />
                            <Board language={language} guesses={played} draft={example.draft} />
                            <Board language={language} guesses={guesses} />
                        </div>
                    </DialogExample>
                </section>
            </main>
        </div>
    );
}
