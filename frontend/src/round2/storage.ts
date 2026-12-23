import { initialData } from "../seedData";
import type { Round2Data } from "./types";

const STORAGE_KEY = "assignspace.round2.data";

function isRound2Data(value: unknown): value is Round2Data {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const data = value as Record<string, unknown>;

  return (
    Array.isArray(data.accounts) &&
    Array.isArray(data.courses) &&
    Array.isArray(data.groups) &&
    Array.isArray(data.assignments) &&
    Array.isArray(data.acknowledgements)
  );
}

export function loadData(): Round2Data {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return structuredClone(initialData);
    }

    const parsed: unknown = JSON.parse(savedData);

    if (isRound2Data(parsed)) {
      return parsed;
    }

    console.warn("Saved AssignSpace data has an invalid format.");
  } catch (error) {
    console.error("Could not load AssignSpace data.", error);
  }

  return structuredClone(initialData);
}

export function saveData(data: Round2Data): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );

    return true;
  } catch (error) {
    console.error("Could not save AssignSpace data.", error);
    return false;
  }
}

export function resetData(): boolean {
  return saveData(structuredClone(initialData));
}