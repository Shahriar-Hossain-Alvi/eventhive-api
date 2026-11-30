export interface ICreateEvent {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
}
export interface ISearchEvent {
    title?: string;
    description?: string;
}
export interface IUpdateEvent {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number;
}
//# sourceMappingURL=event.interface.d.ts.map