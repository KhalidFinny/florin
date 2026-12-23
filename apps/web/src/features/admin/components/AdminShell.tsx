import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useSignOut } from "../hooks/useAdminActions";
import { Button } from "./ui/Button";

export type AdminView = "overview" | "requests" | "inventory" | "money";

const TITLES: Record<AdminView, string> = {
	overview: "Overview",
	requests: "Requests",
	inventory: "Inventory",
	money: "Money",
};

const NAV: { id: AdminView; label: string }[] = [
	{ id: "overview", label: "Overview" },
	{ id: "requests", label: "Requests" },
	{ id: "inventory", label: "Inventory" },
	{ id: "money", label: "Money" },
];

function NavLink({
	id,
	label,
	count,
	active,
}: {
	id: AdminView;
	label: string;
	count?: number;
	active: boolean;
}) {
	return (
		<Link
			to="/admin"
			search={{ view: id, ref: undefined }}
			aria-current={active ? "page" : undefined}
			className={`flex min-h-11 items-center gap-2 rounded-full px-2.5 text-inst-body transition-colors ${
				active
					? "bg-inst-tint font-semibold text-forest"
					: "text-ink hover:bg-inst-ground"
			}`}
		>
			<span className="flex-1 whitespace-nowrap">{label}</span>
			{count ? (
				<span className="text-inst-caption tabular-nums text-muted">
					{count}
				</span>
			) : null}
		</Link>
	);
}

export function AdminShell({
	view,
	pending,
	children,
}: {
	view: AdminView;
	pending: number;
	children: ReactNode;
}) {
	const signOut = useSignOut();

	return (
		<div className="inst-ground min-h-svh bg-inst-ground text-ink lg:grid lg:grid-cols-[216px_minmax(0,1fr)]">
			<nav
				aria-label="Admin"
				className="hidden border-r border-line bg-white px-3 py-4 lg:flex lg:flex-col lg:gap-6"
			>
				<Link
					to="/"
					className="px-2.5 font-display text-[1.375rem] leading-none text-forest"
				>
					Florin
				</Link>
				<ul className="grid gap-0.5">
					{NAV.map((item) => (
						<li key={item.id}>
							<NavLink
								id={item.id}
								label={item.label}
								active={item.id === view}
								count={item.id === "requests" ? pending : undefined}
							/>
						</li>
					))}
				</ul>
			</nav>

			<div className="flex min-w-0 flex-col">
				<header className="flex min-h-14 items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
					<h1 className="text-inst-title-3 text-ink">{TITLES[view]}</h1>
					<div className="ml-auto">
						<Button
							variant="quiet"
							onClick={() => signOut.mutate()}
							disabled={signOut.isPending}
						>
							{signOut.isPending ? "Signing out" : "Sign out"}
						</Button>
					</div>
				</header>

				<nav
					aria-label="Admin"
					className="flex gap-1 overflow-x-auto border-b border-line bg-white px-2 py-2 lg:hidden"
				>
					{NAV.map((item) => (
						<NavLink
							key={item.id}
							id={item.id}
							label={item.label}
							active={item.id === view}
							count={item.id === "requests" ? pending : undefined}
						/>
					))}
				</nav>

				<main className="min-w-0 px-4 py-5 lg:px-6 lg:py-6">
					<div className="mx-auto w-full max-w-[1100px]">{children}</div>
				</main>
			</div>
		</div>
	);
}
