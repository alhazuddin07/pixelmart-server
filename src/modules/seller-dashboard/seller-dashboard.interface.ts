
export interface ISellerDashboardStats {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossEarnings: number;
    totalCommission: number;
    netEarnings: number;
    averageRating: number | null;
}

export interface IMonthlySales {
    month: string;
    sales: number;
    earnings: number;
}

export interface IBestSellingProduct {
    productId: string;
    productName: string;
    thumbnailImage: string;
    totalSold: number;
    totalRevenue: number;
}

export interface ISellerDashboardResponse {
    stats: ISellerDashboardStats;
    monthlySales: IMonthlySales[];
    bestSellingProducts: IBestSellingProduct[];
}
