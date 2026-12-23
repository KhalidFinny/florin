export type Slot = { speciesId: string; color: string };

export type Species = {
	id: string;
	name: string;
	unitType: "stem" | "bunch";
	stemsPerUnit: number;
	pricePerUnit: number;
	unitsInStock: number;
	/** What a buyer may take, after the walk-in reserve is set aside. */
	sellable: number;
	/** A human counted this recently. Stale stock is presented as provisional. */
	verified: boolean;
	colors: string[];
	photoUrl: string | null;
	updatedAt: number;
};

export type Preset = {
	id: string;
	name: string;
	note: string;
	price: number;
	slots: Slot[];
};

export type Hours = {
	days: number[];
	openMinute: number;
	closeMinute: number;
	makeMinutes: number;
	windowMinutes: number;
};

export type CollectionWindow = { from: number; to: number };

/** Everything the shop knows about its own clock, computed on the server. */
export type ShopState = {
	hours: Hours;
	isOpen: boolean;
	opensAt: number;
	now: number;
	windows: CollectionWindow[];
};

export type Catalogue = {
	species: Species[];
	presets: Preset[];
	shop: ShopState;
};
