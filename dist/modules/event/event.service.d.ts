import type { ICreateEvent, IUpdateEvent } from "./event.interface";
declare const create_event: (organizer_id: number, data: ICreateEvent) => Promise<any>;
declare const get_all_events: (search?: string) => Promise<any[]>;
declare const get_single_events: (event_id: number) => Promise<any>;
declare const update_an_event: (event_id: number, organizer_id: number, update_data: IUpdateEvent) => Promise<any>;
declare const delete_an_event: (event_id: number, organizer_id: number) => Promise<null>;
export declare const event_service: {
    create_event: typeof create_event;
    get_all_events: typeof get_all_events;
    get_single_events: typeof get_single_events;
    update_an_event: typeof update_an_event;
    delete_an_event: typeof delete_an_event;
};
export {};
//# sourceMappingURL=event.service.d.ts.map