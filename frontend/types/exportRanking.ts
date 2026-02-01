export interface DiaxExportRankingResponse {
    status: "ok" | "error";
    file: string;
    players: number;
    sum_total: number;
}

export interface ExportRankingFormValues {
    file_path: string;
}