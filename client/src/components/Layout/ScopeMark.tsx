export default function ScopeMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="scope-mark"
    >
      <path
        d="M23 6H13a5 5 0 0 0 0 10h6a5 5 0 0 1 0 10H9"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="m22 3 3 3-3 3M10 23l-3 3 3 3"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
