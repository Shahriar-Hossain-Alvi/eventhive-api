import type { NextFunction, Request, Response } from "express";
declare const create_event: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const get_all_events: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const get_single_events: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const update_an_event: (req: Request, res: Response, next: NextFunction) => Promise<void>;
declare const delete_an_event: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const event_controller: {
    create_event: typeof create_event;
    get_all_events: typeof get_all_events;
    get_single_events: typeof get_single_events;
    update_an_event: typeof update_an_event;
    delete_an_event: typeof delete_an_event;
};
export {};
//# sourceMappingURL=event.controller.d.ts.map