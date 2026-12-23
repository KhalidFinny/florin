import { useMutation, useQueryClient } from "@tanstack/react-query";
import { confirmOrder, rejectOrder, setOrderStatus } from "../api/orders";
import { useAdminRefresh } from "../api/queries";
import { adminLogout } from "../api/session";
import {
	setSpeciesStock,
	uploadOrderPhoto,
	uploadSpeciesPhoto,
} from "../api/shop";

export function useSignOut() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => adminLogout(),
		onSuccess: () => queryClient.clear(),
	});
}

export function useConfirmOrder() {
	const refresh = useAdminRefresh();
	return useMutation({
		mutationFn: (input: {
			ref: string;
			finalPrice: number;
			readyAt: number;
			staffNote?: string;
		}) => confirmOrder({ data: input }),
		onSuccess: () => refresh(),
	});
}

export function useRejectOrder() {
	const refresh = useAdminRefresh();
	return useMutation({
		mutationFn: (input: { ref: string; staffNote: string }) =>
			rejectOrder({ data: input }),
		onSuccess: () => refresh(),
	});
}

export function useAdvanceOrder() {
	const refresh = useAdminRefresh();
	return useMutation({
		mutationFn: (input: {
			ref: string;
			status: "ready" | "collected" | "delivered";
		}) => setOrderStatus({ data: input }),
		onSuccess: () => refresh(),
	});
}

export function useSetStock() {
	const refresh = useAdminRefresh();
	return useMutation({
		mutationFn: (input: { id: string; unitsInStock: number }) =>
			setSpeciesStock({ data: input }),
		onSuccess: () => refresh(),
	});
}

export function useUploadPhoto() {
	const refresh = useAdminRefresh();
	return useMutation({
		mutationFn: (input: { id: string; contentType: string; base64: string }) =>
			uploadSpeciesPhoto({ data: input }),
		onSuccess: () => refresh(),
	});
}

export function useUploadOrderPhoto() {
	const refresh = useAdminRefresh();
	return useMutation({
		mutationFn: (input: { ref: string; contentType: string; base64: string }) =>
			uploadOrderPhoto({ data: input }),
		onSuccess: () => refresh(),
	});
}
