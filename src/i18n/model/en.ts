import type { Texts } from './texts';

export const en: Texts = {
    pageTitle: 'Token: the word of the day',
    language: 'Language',
    statistics: 'Statistics',
    help: 'Help',
    close: 'Close',
    send: 'Send',
    sending: 'Sending',
    delete: 'Delete',
    share: 'Share result',
    attempt: (number, total) => `Attempt ${number} of ${total}`,
    inProgress: 'in progress',
    empty: 'empty',
    marks: { correct: 'correct', present: 'in another position', absent: 'absent' },
};
