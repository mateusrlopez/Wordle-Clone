'use client';

import { useRef, type ReactNode } from 'react';
import { MainButton } from '@/shared/components/buttons';
import { Dialog, type DialogControls } from '@/shared/components/dialog';

export function DialogExample({
    title,
    closeLabel,
    children,
}: {
    title: string;
    closeLabel: string;
    children: ReactNode;
}) {
    const dialog = useRef<DialogControls>(null);

    return (
        <>
            <MainButton onClick={(event) => dialog.current?.open(event.currentTarget)}>
                {title}
            </MainButton>
            <Dialog ref={dialog} title={title} closeLabel={closeLabel}>
                {children}
            </Dialog>
        </>
    );
}
