# Design

How the interface looks and behaves. What each screen must do is in the [requirements](requirements.md).

**Approved:** 2026-12-31, by the user. The [reference screens](design/reference-screens.html) are drawn from this document.

## Direction

The game is an object: pieces on a board. The state of a letter is something physical that happened to its piece. A correct piece is locked in its place. A piece from another position sits crooked. An absent piece sinks into the board. When in doubt, choose what a real piece would do.

- The game is called **Token**, in both languages.
- Only the dark theme, for everyone, whatever the device asks for.
- Components and icons are our own, and the icons are drawn in outline. No library of components, icons or charts.
- Help and statistics open in a window over the game.

## Quality rules

Each one can be checked in the running app.

1. It works from 320 px of width, without sideways scroll from that width up.
2. The board and the whole keyboard fit without scrolling at 320 x 568, 375 x 667, 768 x 1024, 1024 x 768 and 1280 x 800. On shorter screens the page scrolls down.
3. Everything works with the keyboard, and the focus is always visible.
4. Contrast is at least 4.5:1 for text, and 3:1 for icons, for the outline of the empty places of the current attempt, and for the white ring of the focus against the background around it.
5. No information depends on color alone. Each mark also has its own shape: outline, crooked or sunk. On a key, a dot takes the place of crooked.
6. Keys are at least 26 px wide, and 48 px high with their lower edge. Every other control is at least 44 x 44 px.
7. At the default size of text, a message never moves the board: its space is always reserved.
8. With reduced motion asked by the device nothing moves, not even a pressed key, and the marks of a guess appear together. The crooked piece stays crooked, because it is a mark and not a movement.
9. Messages, the result and the windows follow the size of text chosen in the browser. The letters of the pieces, the keys and the header do not, because they fill a fixed place: they grow with the zoom of the browser. The title of a window grows up to 36 px. With text at 200%, with the zoom that leaves 320 px of width and with the text spacing of WCAG 1.4.12, nothing is cut or covered, and the page scrolls down when it needs more height.
10. With the high contrast of the system, each mark has its own border: double for correct, dashed for present, dotted for absent, solid for a piece typed or a key not used. The empty places of the current attempt have a border, and those of the later ones do not.

## Colors

By role. Defined once in the code.

| Role | Value | Use |
|---|---|---|
| `table` | `#4a2338` | Background of the page |
| `board` | `#351626` | Board and windows |
| `slot` | `#260e1b` | Empty place, absent piece |
| `slot-shade` | `#1a0812` | Inner shadow of a place, inner ring of the focus on a key, and the veil behind a window, at 78% |
| `slot-next` | `#a67c92` | Outline of the empty places of the current attempt, and of the field with the text to share |
| `text` | `#ffeede` | Text and icons on `table` and `board` |
| `text-soft` | `#dcb9c9` | Secondary text, and the letter of an absent piece |
| `piece`, `piece-text`, `piece-edge` | `#ffeede`, `#351626`, `#c9a995` | Piece typed and not sent, key not used yet, current language, main button |
| `correct`, `correct-text`, `correct-edge` | `#5fd0b4`, `#0d3028`, `#2f8a75` | Letter in the correct position, and the bar of the game of today |
| `present`, `present-text`, `present-edge` | `#ffb84d`, `#402400`, `#b87413` | Letter present in another position, and the piece of the icon |
| `focus` | `#ffffff` | Outline of the focus |

## Type and shape

- **Font:** Bricolage Grotesque, served by the game itself and never by another site.
- **Volume:** pieces, keys, the current language and the main button have a lower edge. Text, messages, windows and icons are flat.
- **Corners and edges:** piece 9 px and edge of 4 px. Key 8 px and edge of 3 px. Main button 12 px and edge of 4 px. Board and window 16 px.

| Text | Size | Weight |
|---|---|---|
| Common text | 16 px | 500 |
| Name, title of a window | 24 px | 800 |
| Letter of a piece | 56% of its side | 800, or 500 when absent |
| Letter of a key | 18 px | 700, or 500 when absent |
| Send key | 14 px, 12 px below 360 px of width | 700 |
| Language | 15 px | 700 |
| Message | 16 px, 15 px below 360 px of width | 700 |
| Result | 20 px | 800 |
| Countdown | 20 px | 800 |
| Numbers of the statistics | 22 px | 800 |
| Main button, title of the bars, number in a bar | 16 px | 700 |

### Measures by screen

Sizes of text are for the default size of the browser.

The side of a piece is a sixth of the height left by everything else on the page, never below 36 px nor above the maximum of the table.

| Screen | Maximum side | Height of a key, with its edge | Maximum width of a letter key, and of send and delete | Width of the game |
|---|---|---|---|---|
| Below 360 px of width | 42 px | 48 px | 44 px, 70 px | The screen |
| From 360 px | 48 px | 52 px | 44 px, 70 px | Up to 480 px |
| From 600 px | 64 px | 56 px | 44 px, 70 px | Up to 480 px |
| From 600 px of width and 1000 px of height | 72 px | 64 px | 56 px, 88 px | Up to 600 px |
| Below 500 px of height, at any width | 36 px | 48 px | 44 px, 70 px | Up to 480 px |

Keys are 4 px apart and the sides of the page have 8 px. Send and delete are 1.7 times as wide as a letter. The reference screens use the maximum side in each size, so the calculation of the side is checked in the running app.

One column in the center, at any width. The keyboard is the end of the page and is never fixed over it. A window is up to 440 px wide.

## Icon

The source is [favicon.svg](design/favicon.svg): one crooked piece in `present`, with the letter T, over a square in `table` with round corners. It is the same on light and dark tabs. The letter is drawn as a shape, without depending on a font. Where the system cuts the corners by itself, such as the home screen of a phone, the square goes without round corners. In the header, the same piece goes without the square, beside the name.

## Components

| Component | Behavior |
|---|---|
| Piece | **Typed:** raised, in `piece`. **Correct:** `correct`, straight, with an outline of 2 px engraved 3 px inside its edge. **Present:** `present`, turned 9 degrees to the left and at 92% of its size. **Absent:** sunk, letter in `text-soft` over `slot` |
| Current attempt | Its empty places have an outline in `slot-next`. Later attempts do not. The outline passes to the next attempt after the reveal, and there is none once the game is finished |
| Reveal | The pieces of the guess stay as typed until each one drops with its mark, from left to right, 110 ms apart and 380 ms each. The keys, the result and the announcement wait for the last one. Nothing typed during the reveal counts. It does not play again when the page is reloaded |
| Win | When the reveal ends, the five pieces of the word rise together 14 px, at 110% of their size, and hit the board, which goes down 5 px and comes back. The correct and the present pieces of the other attempts jump 4 px with the impact. It takes 0.9 s. The result is already there and its button works. It happens once, on the winning guess, and not when the page is reloaded |
| Key | Same marks as the pieces, except the present one, which is straight, with a dot of 6 px in `present-text`, centered 5 px above its lower edge. It goes down when pressed. An absent key still works. A fast double touch does not zoom, and a long one does not select the letter. QWERTY, with 26 letters, in both languages |
| Physical keyboard | A letter with an accent, or a cedilla, counts as the letter without it. Enter sends the guess, except when the focus is on a control, which it activates. The keys of the screen are controls too, so Enter on Delete deletes. A key pressed by mouse or touch does not take the focus, and then Enter still sends |
| Waiting | From sending until the reply, the send key shows three dots and is announced as sending, and no key works. After 10 seconds without a reply it counts as a failure: the keys work again, the message appears, and the same guess can be sent again. A reply that arrives later is ignored, and the guess sent again uses one attempt only. Meanwhile, and during the reveal, statistics and help work, the language does not, and the focus stays where it was |
| Message | Plain text right above the board, and centered with it in the free space, in one line at the default size of text. It leaves at the next letter, delete or send. The same message appears and is announced again if the mistake is repeated. If it is out of view, as on a phone on its side, the page scrolls to show it |
| Refused guess | The attempt shakes sideways once, for 300 ms, and the letters stay |
| Result | Takes the place of the keyboard, centered and grouped: result with the word, countdown, main button. Each sentence of the result begins on its own line. From 600 px of width and 1000 px of height, the group begins at the top of its area, close to the board. It is at least as high as the keyboard, and grows with its text. If the focus was on the keyboard, it goes to the result |
| Main button | In `piece`, up to 340 px wide. After copying the result, it says so for 2 seconds, and it is announced |
| Copy failed | The text appears in a window, in a field that shows all of it, with the focus on the field and all of the text selected |
| Window | Over the game, with a veil. It closes with its button, with Esc and by a click that begins and ends outside. The focus goes to its close button, except when copying failed, does not go to the page behind, and comes back to the control that opened it. If it is taller than the screen, only its content scrolls, and only then it takes the focus, with the name of the window |
| Focus | White ring of 3 px outside the control. On a key there is a dark ring between the two, so that it is not mistaken for the outline of a correct letter |
| Language | `PT` and `EN` side by side in the header, with the current one raised. They are links to the two addresses, named "PT, Português" and "EN, English" |

### Screen readers

- The board has a group for each attempt, with its number. An empty attempt says so, and the current one says that it is in progress.
- Each piece says its letter and its mark. So does each key already used.
- Each letter typed is announced, and each one deleted.
- After the reveal, one announcement says each letter with its mark, the number of the attempt and, at the end of the game, the result. When the focus goes to the result, the announcement leaves it out, so that it is not said twice.
- Messages, sending and the copy of the result are announced without moving the focus.
- Each bar of the statistics says its number of attempts and of wins, and which one is the game of today.

## Screens

| Address | Screen | What comes first |
|---|---|---|
| `/pt`, `/en` | The game | The board. Header with the piece, the name, language, statistics and help |
| Same | Finished game | The board, then the result |
| Same | The day changed on a finished game | The result stays. The text of the new word and a button to play take the place of the countdown, side by side. The share button stays |
| Same | The game did not open | Header, one sentence and a button to try again. It appears when the page opens but the server does not tell the day, by an error or after 10 seconds. If the page itself does not arrive, what appears is the page of the browser or of the hosting |
| Same, window | Help | Three pieces, one for each mark, with what each one means |
| Same, window | Statistics of the language of the page | Games, wins and streak in rows, then the wins by number of attempts |

- `/` goes to the last language used and, without one, to the language of the browser. Opening `/pt` or `/en` makes it the last one used.
- The page opens with the board empty and the keys not working yet. When the server tells the day, the saved game of that day enters at once, without a reveal, and the keys work. Nothing else shows that it is loading.
- A saved game that cannot be read counts as no game, without a message. If the browser does not let the page save, the message about it appears when the page opens, and leaves like any other.
- When the countdown reaches zero, the button to play appears after the server confirms the new day. Without a reply it stays at zero and the page asks again every 30 seconds. The button opens the page again, as in any visit. The same happens under an open window, which stays open. In a game not finished, nothing changes until the next guess.
- The help never opens by itself.
- The help says the time of the new word in UTC and in the time of the player's device. The time of the device is only for this text.
- In the statistics, the bar of the finished game of today, if it was won, is in `correct` and has the same outline as a correct piece. The others are in `piece`, and zero is in `slot`.
- In the text to share, the marks are 🟩 for correct, 🔶 for present and ⚫ for absent, each with its own shape.

## Words

Short sentences, in the second person. An error says what happened and what to do. It does not apologize or blame.

| Moment | Portuguese | English |
|---|---|---|
| Letters missing | Faltam letras. A palavra tem 5. | Not enough letters. The word has 5. |
| Not in the list | Essa palavra não está na lista. | That word is not in the list. |
| Server without reply | Sem resposta do servidor. Envie de novo. | The server did not respond. Send again. |
| The day changed | Chegou uma nova palavra. | There is a new word. |
| The browser does not save | Este navegador não salva a partida. | This browser does not save the game. |
| Button after the day changed | Jogar | Play |
| Won | Você acertou em 4 tentativas. A palavra era PLUMA. | You got it in 4 attempts. The word was PLANT. |
| Won in one | Você acertou de primeira. A palavra era PLUMA. | You got it on the first attempt. The word was PLANT. |
| Lost | Não foi desta vez. A palavra era PLUMA. | Not this time. The word was PLANT. |
| Countdown | Próxima palavra em | Next word in |
| Share | Compartilhar resultado | Share result |
| Shared | Resultado copiado | Result copied |
| Copy failed, title and text | Resultado. Não foi possível copiar. Copie o texto abaixo. | Result. Could not copy. Copy the text below. |
| Did not open, text and button | Não foi possível abrir o jogo. Tentar de novo | The game could not be opened. Try again |
| Keys | Enviar, Enviando, Apagar | Send, Sending, Delete |
| Header and windows | Idioma, Estatísticas, Ajuda, Fechar | Language, Statistics, Help, Close |
| Title of the page | Token: a palavra do dia | Token: the word of the day |
| Letter deleted, for screen readers | A, apagada | A, deleted |
| Marks, for screen readers | correta, em outra posição, ausente | correct, in another position, absent |
| Attempt, for screen readers | Tentativa 4 de 6, em andamento, vazia | Attempt 4 of 6, in progress, empty |
| Bar, for screen readers | 4 tentativas: 8 vitórias, partida de hoje | 4 attempts: 8 wins, game of today |
| Statistics | Partidas, Vitórias, Sequência, 5 dias, 1 dia | Games, Wins, Streak, 5 days, 1 day |
| Title of the bars | Vitórias por número de tentativas | Wins by number of attempts |
| Note of the statistics | As estatísticas ficam só neste navegador. | The statistics are kept only in this browser. |

**Help, in Portuguese:** Descubra a palavra de 5 letras em até 6 tentativas. / A letra está na posição correta. / A letra existe na palavra, em outra posição. / A letra não está na palavra. / Digite sem acentos nem cedilha. O jogo mostra a grafia correta. / A palavra muda todo dia às 00:00 UTC, 21:00 no seu horário. Uma partida aberta nessa hora é encerrada e conta como dia não jogado.

**Help, in English:** Find the 5-letter word in up to 6 attempts. / The letter is in the correct position. / The letter is in the word, in another position. / The letter is not in the word. / The word changes every day at 00:00 UTC, 09:00 PM in your time. A game open at that moment ends, and counts as a day not played.

**Text to share:** the first line has the name, the language, the day in UTC and the attempts, with an X when the game was lost: `Token PT 2026-12-31 4/6`, `Token EN 2026-12-31 X/6`. Then an empty line, and one line of marks for each attempt.

Terms: **palavra** and **word** for what has to be discovered, never "termo" or "answer". **Tentativa** and **attempt**. **Sequência** and **streak**.
