import type { ComponentPropsWithoutRef } from 'react';
import styles from './controls.module.css';

type Props = Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'className'>;

export function MainButton(props: Props) {
    return <button {...props} type="button" className={styles.main} />;
}

export function IconButton(props: Props) {
    return <button {...props} type="button" className={styles.control} />;
}
