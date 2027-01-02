import { languages, type Language } from '@/i18n/model/languages';
import type { Game, Guess } from '../model/game';
import { maxAttempts, wordLength, type Mark } from '../model/rules';
import styles from './board.module.css';
import surfaces from './surfaces.module.css';

export function Piece({
    language,
    letter,
    mark,
    current,
}: {
    language: Language;
    letter?: string;
    mark?: Mark;
    current?: boolean;
}) {
    const label = mark ? `${letter}, ${languages[language].texts.marks[mark]}` : letter;
    const emptyState = current ? 'current' : undefined;
    const state = mark ?? (letter ? 'typed' : emptyState);

    return (
        <div
            className={`${styles.piece} ${surfaces.surface}`}
            data-state={state}
            data-surface
            role={letter ? 'img' : undefined}
            aria-label={label}
            aria-hidden={!letter || undefined}>
            {letter}
        </div>
    );
}

function Attempt({
    language,
    number,
    guess,
    draft,
}: {
    language: Language;
    number: number;
    guess?: Guess;
    draft?: string;
}) {
    const texts = languages[language].texts;
    const unplayed = draft !== undefined ? texts.inProgress : texts.empty;
    const status = guess ? undefined : unplayed;
    const label = [texts.attempt(number, maxAttempts), status].filter(Boolean).join(', ');
    const letters = Array.from(guess?.spelling ?? draft ?? '');

    return (
        <div className={styles.attempt} role="group" aria-label={label}>
            {Array.from({ length: wordLength }, (_, index) => (
                <Piece
                    key={index}
                    language={language}
                    letter={letters[index]}
                    mark={guess?.marks[index]}
                    current={draft !== undefined}
                />
            ))}
        </div>
    );
}

export function Board({
    language,
    guesses = [],
    draft,
}: {
    language: Language;
    guesses?: Game;
    draft?: string;
}) {
    return (
        <div className={styles.board}>
            {Array.from({ length: maxAttempts }, (_, index) => (
                <Attempt
                    key={index}
                    language={language}
                    number={index + 1}
                    guess={guesses[index]}
                    draft={index === guesses.length ? draft : undefined}
                />
            ))}
        </div>
    );
}
