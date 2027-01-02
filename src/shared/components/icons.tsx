export function TokenIcon() {
    return (
        <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
            <g transform="rotate(-9 16 16)">
                <rect x="3" y="4.6" width="26" height="25.4" rx="6" fill="var(--present-edge)" />
                <rect x="3" y="1.8" width="26" height="25.4" rx="6" fill="var(--present)" />
                <path d="M8.6 7.4h14.8v4.5h-5.1v10.2h-4.6V11.9H8.6z" fill="var(--present-text)" />
            </g>
        </svg>
    );
}

export function StatisticsIcon() {
    return (
        <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true">
            <path d="M2.5 11.5h4.6V20H2.5zM8.7 3h4.6v17H8.7zM14.9 8h4.6v12h-4.6z" />
        </svg>
    );
}

export function HelpIcon() {
    return (
        <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true">
            <circle cx="11" cy="11" r="9" />
            <path d="M8.3 8.6a2.7 2.7 0 1 1 3.9 2.4c-.8.4-1.2.9-1.2 1.8M11 15v1.6" />
        </svg>
    );
}

export function DeleteIcon() {
    return (
        <svg
            width="24"
            height="18"
            viewBox="0 0 24 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true">
            <path d="M8 1.5h14v15H8L1.5 9zM12 6l6 6M18 6l-6 6" />
        </svg>
    );
}

export function CloseIcon() {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" />
        </svg>
    );
}
