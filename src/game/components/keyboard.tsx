'use client';

import { languages, type Language } from '@/i18n/model/languages';
import { DeleteIcon } from '@/shared/components/icons';
import controls from '@/shared/components/controls.module.css';
import type { Mark } from '../model/rules';
import styles from './keyboard.module.css';
import surfaces from './surfaces.module.css';

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function Keyboard({
    language,
    marks,
    state = 'ready',
    onKey,
}: {
    language: Language;
    marks?: ReadonlyMap<string, Mark>;
    state?: 'ready' | 'disabled' | 'waiting';
    onKey?: (key: string) => void;
}) {
    const texts = languages[language].texts;
    const waiting = state === 'waiting';
    const disabled = state !== 'ready';

    function key(value: string) {
        const wide = value.length > 1;
        const mark = marks?.get(value.toLowerCase());
        const sendLabel = waiting ? texts.sending : texts.send;
        const letterLabel = mark ? `${value}, ${texts.marks[mark]}` : value;
        const name = { Enter: sendLabel, Backspace: texts.delete }[value] ?? letterLabel;
        const sendFace = waiting ? '•••' : texts.send;
        const face = { Enter: sendFace, Backspace: <DeleteIcon /> }[value] ?? value;

        return (
            <button
                type="button"
                key={value}
                className={`${styles.key} ${surfaces.surface}`}
                data-wide={wide || undefined}
                data-surface
                data-state={mark ?? 'unused'}
                aria-label={name}
                aria-disabled={disabled || undefined}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                    if (!disabled) onKey?.(value);
                }}>
                {face}
            </button>
        );
    }

    return (
        <div className={styles.keyboard}>
            {rows.map((row, index) => (
                <div className={styles.row} key={row}>
                    {(index === 2 ? ['Enter', ...row, 'Backspace'] : [...row]).map(key)}
                </div>
            ))}
            <span role="status" className={controls.visuallyHidden}>
                {waiting ? texts.sending : ''}
            </span>
        </div>
    );
}
