import type { IBookingEventTicket } from "./booking.interface";
declare const book_event_ticket: (user_id: number, data: IBookingEventTicket) => Promise<any>;
declare const get_user_bookings: (user_id: number) => Promise<{
    id: any;
    event: {
        id: any;
        title: any;
        date: any;
        location: any;
    };
    tickets_booked: any;
    total_price: any;
    status: any;
    created_at: any;
}[]>;
declare const cancel_bookings: (booking_id: number, user_id: number) => Promise<any>;
export declare const booking_service: {
    book_event_ticket: typeof book_event_ticket;
    get_user_bookings: typeof get_user_bookings;
    cancel_bookings: typeof cancel_bookings;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map