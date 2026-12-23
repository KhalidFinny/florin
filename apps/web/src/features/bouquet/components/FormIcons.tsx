import type { ReactNode } from "react";

type IconProps = { className?: string };

const BASE = "h-4 w-4 shrink-0";

function Svg({ className, children }: IconProps & { children: ReactNode }) {
	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={`${BASE} ${className ?? ""}`}
		>
			{children}
		</svg>
	);
}

export function ClockIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<circle cx="12" cy="12" r="8.25" />
			<path d="M12 7.5V12l3 1.8" />
		</Svg>
	);
}

export function BagIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<path d="M6.2 8.2h11.6l-1 11.3H7.2L6.2 8.2Z" />
			<path d="M9.4 8.2V6.6a2.6 2.6 0 0 1 5.2 0v1.6" />
		</Svg>
	);
}

export function VanIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<path d="M3.2 15.4V8.4h8.2v7h-8.2Z" />
			<path d="M11.4 10.4h4.2l3.2 3v2h-7.4" />
			<circle cx="6.6" cy="16.6" r="1.4" />
			<circle cx="16.4" cy="16.6" r="1.4" />
		</Svg>
	);
}

export function UserIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<circle cx="12" cy="8.6" r="2.9" />
			<path d="M5.8 19c0-3.1 2.8-4.9 6.2-4.9s6.2 1.8 6.2 4.9" />
		</Svg>
	);
}

export function PhoneIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<path d="M7.3 4.8h2.9l1.3 3.3-1.9 1.4a9.6 9.6 0 0 0 4.9 4.9l1.4-1.9 3.3 1.3v2.9a2 2 0 0 1-2.2 2A15 15 0 0 1 5.3 7a2 2 0 0 1 2-2.2Z" />
		</Svg>
	);
}

export function NoteIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<path d="M4.6 6.4h14.8v8.9h-8.3l-4 3.2v-3.2H4.6V6.4Z" />
		</Svg>
	);
}

export function SendIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<path d="M4.6 11.6 19.2 4.8l-4.1 14.9-4-5.5-6.5-2.6Z" />
			<path d="m11.1 14.2 8.1-9.4" />
		</Svg>
	);
}

export function ChevronIcon({ className }: IconProps) {
	return (
		<Svg className={className}>
			<path d="m7.5 10 4.5 4.5L16.5 10" />
		</Svg>
	);
}
