import type { NextFunction, Request, Response } from "express";
declare const book_event_ticket: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const get_user_bookings: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const cancel_bookings: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const booking_controller: {
    book_event_ticket: typeof book_event_ticket;
    get_user_bookings: typeof get_user_bookings;
    cancel_bookings: typeof cancel_bookings;
};
export {};
//# sourceMappingURL=booking.controller.d.ts.map