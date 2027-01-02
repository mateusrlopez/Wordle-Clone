export type Texts = {
    pageTitle: string;
    language: string;
    statistics: string;
    help: string;
    close: string;
    send: string;
    sending: string;
    delete: string;
    share: string;
    attempt: (number: number, total: number) => string;
    inProgress: string;
    empty: string;
    marks: { correct: string; present: string; absent: string };
};
