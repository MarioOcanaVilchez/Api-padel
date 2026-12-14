export interface Court {
    id: string,
    name: string,
    surface: string,
    active: boolean
}

export interface Booking {
    id: string,
    courtId: string,
    playerName: string,
    date: string,          // YYYY-MM-DD
    hour: number,          // 8-22
    createdAt: string      // ISO 8601
}

// Datos que envía el cliente al crear una reserva
export interface NewBooking {
    courtId: string,
    playerName: string,
    date: string,
    hour: number
}

export interface ApiKey {
    id: string,
    name: string,
}

export interface Filtros {
    courtId?: string;
    date?: string;
    api_key?: string;
}
