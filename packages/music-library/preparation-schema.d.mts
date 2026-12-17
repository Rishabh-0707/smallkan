import type { Preparation } from "./preparation-types";
export function emptyPreparation(): Preparation;
export function validPreparation(value: unknown): value is Preparation;
