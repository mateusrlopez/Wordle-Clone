'use client';

import {
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    type PointerEvent,
    type ReactNode,
    type Ref,
} from 'react';
import { IconButton } from './buttons';
import { CloseIcon } from './icons';
import styles from './dialog.module.css';

function onBackdrop(event: PointerEvent<HTMLDialogElement>) {
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    return (
        event.clientX < left ||
        event.clientX >= right ||
        event.clientY < top ||
        event.clientY >= bottom
    );
}

export type DialogControls = {
    open: (opener: HTMLElement, initialFocus?: HTMLElement | null) => void;
};

export function Dialog({
    ref,
    title,
    closeLabel,
    children,
}: {
    ref: Ref<DialogControls>;
    title: string;
    closeLabel: string;
    children: ReactNode;
}) {
    const titleId = useId();
    const modal = useRef<HTMLDialogElement>(null);
    const content = useRef<HTMLDivElement>(null);
    const inner = useRef<HTMLDivElement>(null);
    const opener = useRef<HTMLElement>(null);
    const backdropPress = useRef(false);

    useEffect(() => {
        const dialog = modal.current;
        const body = content.current;
        const children = inner.current;
        if (!dialog || !body || !children) return;

        const observer = new ResizeObserver(() => {
            if (dialog.open) body.tabIndex = body.scrollHeight > body.clientHeight ? 0 : -1;
        });
        observer.observe(body);
        observer.observe(children);
        return () => observer.disconnect();
    }, []);

    useImperativeHandle(
        ref,
        () => ({
            open(trigger, initialFocus) {
                const dialog = modal.current;
                const body = content.current;
                if (!dialog || !body || dialog.open) return;

                opener.current = trigger;
                backdropPress.current = false;
                dialog.showModal();
                const scrolls = body.scrollHeight > body.clientHeight;
                body.tabIndex = scrolls ? 0 : -1;
                const first = initialFocus ?? dialog.querySelector('button');
                first?.focus({ preventScroll: true });
            },
        }),
        []
    );

    return (
        <dialog
            ref={modal}
            className={styles.dialog}
            aria-labelledby={titleId}
            onClose={() => opener.current?.focus({ preventScroll: true })}
            onPointerDown={(event) => {
                backdropPress.current = onBackdrop(event) && event.button === 0;
            }}
            onPointerUp={(event) => {
                backdropPress.current &&= onBackdrop(event);
            }}
            onPointerCancel={() => {
                backdropPress.current = false;
            }}
            onClick={(event) => {
                if (backdropPress.current && event.target === event.currentTarget) {
                    event.currentTarget.close();
                }
                backdropPress.current = false;
            }}>
            <div className={styles.panel}>
                <header className={styles.header}>
                    <h2 id={titleId}>{title}</h2>
                    <IconButton aria-label={closeLabel} onClick={() => modal.current?.close()}>
                        <CloseIcon />
                    </IconButton>
                </header>
                <div
                    className={styles.content}
                    ref={content}
                    role="region"
                    aria-labelledby={titleId}>
                    <div ref={inner}>{children}</div>
                </div>
            </div>
        </dialog>
    );
}
