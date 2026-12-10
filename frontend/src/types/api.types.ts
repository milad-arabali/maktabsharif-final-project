export interface PaginatedApiResponse<T> {
    data: T[];
    totalItems: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;

}

export interface ApiResponse<T> {
    data: T;
    message?: string;
}


export interface ApiError {
    statusCode: number;
    message: string;
    error?: string;
}
