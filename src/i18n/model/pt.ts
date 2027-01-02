import type { Texts } from './texts';

export const pt: Texts = {
    pageTitle: 'Token: a palavra do dia',
    language: 'Idioma',
    statistics: 'Estatísticas',
    help: 'Ajuda',
    close: 'Fechar',
    send: 'Enviar',
    sending: 'Enviando',
    delete: 'Apagar',
    share: 'Compartilhar resultado',
    attempt: (number, total) => `Tentativa ${number} de ${total}`,
    inProgress: 'em andamento',
    empty: 'vazia',
    marks: { correct: 'correta', present: 'em outra posição', absent: 'ausente' },
};
