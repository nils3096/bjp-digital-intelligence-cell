import type { DeskLocale } from "./types";
import type { DeskMessages } from "./types";
import type { ViewCopy } from "./viewCopy";
import { en } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import { viewEn, viewHi, viewMr } from "./viewCopy";

export type { DeskLocale, DeskMessages } from "./types";

export type DeskBundle = DeskMessages & { view: ViewCopy };

const LOCALES: DeskLocale[] = ["en", "hi", "mr"];

export function getBundle(locale: DeskLocale): DeskBundle {
  const messages = { en, hi, mr }[locale];
  const view = { en: viewEn, hi: viewHi, mr: viewMr }[locale];
  return { ...messages, view };
}

export function localeFromIndex(index: number): DeskLocale {
  return LOCALES[index] ?? "en";
}

export function indexFromLocale(locale: DeskLocale): number {
  return LOCALES.indexOf(locale);
}