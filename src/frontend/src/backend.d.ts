import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface OfferingCount {
    count: bigint;
    offeringType: OfferingType;
}
export enum OfferingType {
    jal = "jal",
    madhu = "madhu",
    ghrita = "ghrita",
    pushpa = "pushpa",
    dugdha = "dugdha",
    dadhi = "dadhi"
}
export interface backendInterface {
    getAllOfferingCounts(): Promise<Array<OfferingCount>>;
    getRecentPrayers(): Promise<Array<string>>;
    getTotalCount(): Promise<bigint>;
    makeOffering(offering: OfferingType): Promise<void>;
    submitPrayer(prayer: string): Promise<void>;
}
