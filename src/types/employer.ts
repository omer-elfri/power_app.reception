import { Person } from "./types";

namespace Employer {
    export type Id = number;

    export type Type = Person & {
        id: number,
        rules: Rule[],
        email?: string;
    }

    export type Rule =
        'receptionnist'
        | 'cleaner'
        | 'cooker'
        | 'security'
}

export default Employer;
