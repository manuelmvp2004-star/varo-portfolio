export function ArrowIcon({ down = false }: { down?: boolean }) {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={down ? "M12 5v14m-5-5 5 5 5-5" : "M4 12h16m-6-5 6 5-6 5"} />
        </svg>
    );
}
