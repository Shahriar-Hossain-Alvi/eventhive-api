export type TRole = "attendee" | "organizer";

export interface IUserResponse {
    id: number;
    name: string;
    email: string;
    role: TRole;
}