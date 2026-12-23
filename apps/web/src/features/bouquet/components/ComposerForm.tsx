import type { CollectionWindow, ShopState } from "#/shared/domain/catalogue";
import { formatOpensAt, formatWindow } from "#/shared/lib/shop-time";
import { buttonClass } from "#/shared/ui/Button";
import type { Details, Fulfilment } from "../hooks/useComposer";
import {
	BagIcon,
	ChevronIcon,
	ClockIcon,
	NoteIcon,
	PhoneIcon,
	SendIcon,
	UserIcon,
	VanIcon,
} from "./FormIcons";

type Props = {
	details: Details;
	onField: <K extends keyof Details>(key: K, value: Details[K]) => void;
	shop: ShopState;
	windows: CollectionWindow[];
	chosen: CollectionWindow | undefined;
	onWindow: (from: number) => void;
	canSubmit: boolean;
	pending: boolean;
	error: string | null;
	onSubmit: () => void;
};

const FIELD =
	"h-11 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-[0.875rem] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-green focus:ring-2 focus:ring-green/20";

const ICON =
	"pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted";

const FULFILMENT: { id: Fulfilment; label: string; note: string }[] = [
	{
		id: "pickup",
		label: "Collect",
		note: "Two hours after the florist confirms",
	},
	{
		id: "delivery",
		label: "Delivery",
		note: "Within Jakarta Selatan, same day",
	},
];

export function ComposerForm({
	details,
	onField,
	shop,
	windows,
	chosen,
	onWindow,
	canSubmit,
	pending,
	error,
	onSubmit,
}: Props) {
	const activeFulfilment =
		FULFILMENT.find((option) => option.id === details.fulfilment) ??
		FULFILMENT[0];

	return (
		<form
			className="flex flex-col gap-3"
			onSubmit={(event) => {
				event.preventDefault();
				onSubmit();
			}}
		>
			{!shop.isOpen ? (
				<p className="rounded-lg bg-green-tint px-3 py-2 text-[0.75rem] leading-snug text-ink">
					Shop is shut. Held until {formatOpensAt(shop.opensAt)}.
				</p>
			) : null}

			{windows.length === 0 ? (
				<p className="text-[0.75rem] text-muted">
					No window left today. Call the shop and we will find one.
				</p>
			) : (
				<label className="relative block">
					<span className="sr-only">When you can come</span>
					<ClockIcon className={ICON} />
					<select
						value={chosen?.from ?? windows[0].from}
						onChange={(event) => onWindow(Number(event.target.value))}
						className={`${FIELD} appearance-none pr-8`}
					>
						{windows.map((window) => (
							<option key={window.from} value={window.from}>
								{formatWindow(window.from, window.to)}
							</option>
						))}
					</select>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
					>
						<ChevronIcon className="h-3.5 w-3.5" />
					</span>
				</label>
			)}

			<div>
				<div
					role="radiogroup"
					aria-label="How you get it"
					className="grid grid-cols-2 gap-2"
				>
					{FULFILMENT.map((option) => {
						const active = details.fulfilment === option.id;
						return (
							<label
								key={option.id}
								className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-[0.875rem] transition-colors focus-within:ring-2 focus-within:ring-green/25 ${
									active
										? "border-green bg-green text-paper"
										: "border-line bg-card text-ink hover:border-green"
								}`}
							>
								<input
									type="radio"
									name="fulfilment"
									value={option.id}
									checked={active}
									onChange={() => onField("fulfilment", option.id)}
									className="sr-only"
								/>
								{option.id === "pickup" ? <BagIcon /> : <VanIcon />}
								{option.label}
							</label>
						);
					})}
				</div>
				<p className="mt-1.5 text-[0.75rem] text-muted">
					{activeFulfilment.note}
				</p>
			</div>

			<label className="relative block">
				<span className="sr-only">Your name</span>
				<UserIcon className={ICON} />
				<input
					type="text"
					required
					maxLength={80}
					value={details.buyerName}
					onChange={(event) => onField("buyerName", event.target.value)}
					placeholder="Name on the card"
					className={FIELD}
				/>
			</label>

			<label className="relative block">
				<span className="sr-only">Phone</span>
				<PhoneIcon className={ICON} />
				<input
					type="tel"
					required
					minLength={6}
					maxLength={24}
					value={details.phone}
					onChange={(event) => onField("phone", event.target.value)}
					placeholder="Phone the florist can reach"
					className={FIELD}
				/>
			</label>

			<label className="relative block">
				<span className="sr-only">Anything the florist should know</span>
				<NoteIcon className={ICON} />
				<input
					type="text"
					maxLength={500}
					value={details.note}
					onChange={(event) => onField("note", event.target.value)}
					placeholder="Card message or a colour you want"
					className={FIELD}
				/>
			</label>

			{error ? (
				<p role="alert" className="text-[0.75rem] text-terra">
					{error}
				</p>
			) : null}

			<button
				type="submit"
				disabled={!canSubmit}
				className={buttonClass(
					"loud",
					"md",
					"mt-1 min-h-11 w-full disabled:cursor-not-allowed disabled:opacity-40",
				)}
			>
				<SendIcon />
				{pending ? "Sending…" : "Send to the florist"}
			</button>
			<p className="text-center text-[0.75rem] text-muted">
				No payment yet, the price is confirmed first.
			</p>
		</form>
	);
}
