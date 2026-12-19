export interface ICheckoutItem {
    productId: string;
    quantity: number;
}

export interface ICheckoutRequest {
    items: ICheckoutItem[];
}