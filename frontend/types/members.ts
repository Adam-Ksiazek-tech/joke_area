// frontend/types/members.ts

// ===== Typ dla formularza importu członków =====
export type ImportMembersForm = {
    file_path: string
    clear_before: boolean
}

// ===== Typ członka =====
export type Member = {
    _id: string
    player_id: number
    name: string
    score: number
    rank: number
    won_battles: number
}

// ===== Typ odpowiedzi listy członków =====
export type MembersListResponse = {
    count: number        // liczba rekordów w tej odpowiedzi (limit)
    total: number
    offset: number       // offset wysłany w zapytaniu
    limit: number        // limit wysłany w zapytaniu
    members: Member[]    // tablica członków
}