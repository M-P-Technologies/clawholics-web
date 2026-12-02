import type { SalonSettings } from "../../services/settingsService";
import { MAX_CHANGE_WINDOW_HOURS, MAX_LATE_FEE, MAX_LATE_MINUTES, MIN_CHANGE_WINDOW_HOURS, MIN_LATE_MINUTES, policyProblem } from "../policy";
import { MAX_BOOKING_HOLD_MINUTES as MAX_HOLD_MINUTES, MIN_BOOKING_HOLD_MINUTES as MIN_HOLD_MINUTES } from "../bookingHold";
import { MAX_MIN_NOTICE_HOURS, MIN_MIN_NOTICE_HOURS } from "../bookingNotice";
import { MAX_MAX_ADVANCE_DAYS, MIN_MAX_ADVANCE_DAYS } from "../bookingWindow";
import { isRebookNudgeDays, MAX_REBOOK_NUDGE_DAYS, MIN_REBOOK_NUDGE_DAYS } from "../rebookNudge";

// Admin > Settings: the form's values (text while typing) and the ways to pay it offers

export interface SettingsForm {
  downpayment: string;
  methods: string[];
  birthdayPct: string;
  stampsRequired: string;
  holdMinutes: string;
  noticeHours: string;
  /** How many days ahead a client can book */
  advanceDays: string;
  /** The day-before reminder email */
  reminders: boolean;
  /** Days after a completed visit that a client is asked to rebook; 0 is off */
  rebookDays: string;
  /** Hours before a visit until which a client can still change it or be refunded */
  changeWindowHours: string;
  /** The late fees: minutes late and pesos, twice, and the minutes late that cancel the visit */
  lateFee1Minutes: string;
  lateFee1Amount: string;
  lateFee2Minutes: string;
  lateFee2Amount: string;
  lateCancelMinutes: string;
}

/** The numbers each policy field accepts, for its hint */
export const POLICY_LIMITS = { MIN_CHANGE_WINDOW_HOURS, MAX_CHANGE_WINDOW_HOURS, MIN_LATE_MINUTES, MAX_LATE_MINUTES, MAX_LATE_FEE };

/** The page's tabs: Rewards holds the birthday voucher and the loyalty card */
export type SettingsTab = "payments" | "booking" | "policies" | "rewards" | "client-app";
export const SETTINGS_TABS: { value: SettingsTab; label: string }[] = [
  { value: "payments", label: "Payments" },
  { value: "booking", label: "Booking" },
  { value: "policies", label: "Policies" },
  { value: "rewards", label: "Rewards" },
  { value: "client-app", label: "Client app" },
];

/** The ways to pay the downpayment the site has screens for, by their payment_methods code */
export const PAYMENT_METHOD_CHOICES = [
  { value: "QRPH", label: "QR Ph (online)", hint: "Always on. Clients pay on the payment page by scanning a QR code with any bank or e-wallet app, through Xendit." },
  { value: "GCASH", label: "GCash (online)", hint: "Clients pay with their GCash account on the payment page, through Xendit. GCash must be activated on the salon's Xendit account first, or the payment fails." },
  { value: "MANUAL", label: "Payment proof", hint: "Clients pay outside the site and upload a photo of the receipt, which an admin reviews." },
];

const MAX_DOWNPAYMENT = 100000;
/** The most stamps a loyalty card can need (the card shows one box per stamp) */
export const MAX_LOYALTY_STAMPS = 20;
/** The shortest and longest a new booking can hold its slot while the client pays, in minutes */
export { MIN_BOOKING_HOLD_MINUTES as MIN_HOLD_MINUTES, MAX_BOOKING_HOLD_MINUTES as MAX_HOLD_MINUTES } from "../bookingHold";
/** The least and most notice (hours before a slot starts) a booking can need */
export { MIN_MIN_NOTICE_HOURS as MIN_NOTICE_HOURS, MAX_MIN_NOTICE_HOURS as MAX_NOTICE_HOURS } from "../bookingNotice";
/** The fewest and most days after a visit the rebooking email can go (0 turns it off) */
export { MIN_REBOOK_NUDGE_DAYS, MAX_REBOOK_NUDGE_DAYS } from "../rebookNudge";
/** The fewest and most days ahead a client can be allowed to book */
export { MIN_MAX_ADVANCE_DAYS as MIN_ADVANCE_DAYS, MAX_MAX_ADVANCE_DAYS as MAX_ADVANCE_DAYS } from "../bookingWindow";

export const toForm = (settings: SalonSettings): SettingsForm => ({
  downpayment: String(settings.downpayment_amount),
  // Only the choices above: other saved Xendit channels have no screen and are dropped on save
  methods: PAYMENT_METHOD_CHOICES.map((c) => c.value).filter((m) => settings.payment_methods.includes(m)),
  birthdayPct: String(settings.birthday_discount_pct),
  stampsRequired: String(settings.loyalty_stamps_required),
  holdMinutes: String(settings.booking_hold_minutes),
  noticeHours: String(settings.booking_min_notice_hours),
  advanceDays: String(settings.booking_max_advance_days),
  reminders: settings.booking_reminders_enabled,
  rebookDays: String(settings.rebook_nudge_days),
  changeWindowHours: String(settings.change_window_hours),
  lateFee1Minutes: String(settings.late_fee_1_minutes),
  lateFee1Amount: String(settings.late_fee_1_amount),
  lateFee2Minutes: String(settings.late_fee_2_minutes),
  lateFee2Amount: String(settings.late_fee_2_amount),
  lateCancelMinutes: String(settings.late_cancel_minutes),
});

export const sameForm = (a: SettingsForm, b: SettingsForm) =>
  a.downpayment === b.downpayment && a.birthdayPct === b.birthdayPct && a.stampsRequired === b.stampsRequired && a.holdMinutes === b.holdMinutes && a.noticeHours === b.noticeHours && a.advanceDays === b.advanceDays && a.reminders === b.reminders && a.rebookDays === b.rebookDays && a.changeWindowHours === b.changeWindowHours && a.lateFee1Minutes === b.lateFee1Minutes && a.lateFee1Amount === b.lateFee1Amount && a.lateFee2Minutes === b.lateFee2Minutes && a.lateFee2Amount === b.lateFee2Amount && a.lateCancelMinutes === b.lateCancelMinutes && [...a.methods].sort().join() === [...b.methods].sort().join();

const wholeNumber = (value: string) => (/^\d+$/.test(value.trim()) ? Number(value) : NaN);

/** What's wrong with the form and the tab whose field it is, or null when it can be saved */
export function settingsProblemIn(form: SettingsForm): { message: string; tab: SettingsTab } | null {
  const problem = (tab: SettingsTab, message: string) => ({ tab, message });
  const amount = wholeNumber(form.downpayment);
  if (!(amount >= 1 && amount <= MAX_DOWNPAYMENT)) return problem("payments", `The downpayment must be a whole number of pesos from 1 to ${MAX_DOWNPAYMENT.toLocaleString("en-PH")}.`);
  if (!form.methods.includes("QRPH")) return problem("payments", "QR Ph must stay on: it's the only way to pay on the payment page.");
  const hold = wholeNumber(form.holdMinutes);
  if (!(hold >= MIN_HOLD_MINUTES && hold <= MAX_HOLD_MINUTES)) return problem("booking", `The slot hold must be a whole number of minutes from ${MIN_HOLD_MINUTES} to ${MAX_HOLD_MINUTES}.`);
  const notice = wholeNumber(form.noticeHours);
  if (!(notice >= MIN_MIN_NOTICE_HOURS && notice <= MAX_MIN_NOTICE_HOURS)) return problem("booking", `The notice for a booking must be a whole number of hours from ${MIN_MIN_NOTICE_HOURS} to ${MAX_MIN_NOTICE_HOURS}.`);
  const advance = wholeNumber(form.advanceDays);
  if (!(advance >= MIN_MAX_ADVANCE_DAYS && advance <= MAX_MAX_ADVANCE_DAYS)) return problem("booking", `How far ahead clients can book must be a whole number of days from ${MIN_MAX_ADVANCE_DAYS} to ${MAX_MAX_ADVANCE_DAYS}.`);
  if (!isRebookNudgeDays(wholeNumber(form.rebookDays))) return problem("booking", `The rebooking email must be 0 (off) or a whole number of days from ${MIN_REBOOK_NUDGE_DAYS} to ${MAX_REBOOK_NUDGE_DAYS}.`);
  const policy = policyProblem({
    change_window_hours: wholeNumber(form.changeWindowHours),
    late_fee_1_minutes: wholeNumber(form.lateFee1Minutes),
    late_fee_1_amount: wholeNumber(form.lateFee1Amount),
    late_fee_2_minutes: wholeNumber(form.lateFee2Minutes),
    late_fee_2_amount: wholeNumber(form.lateFee2Amount),
    late_cancel_minutes: wholeNumber(form.lateCancelMinutes),
  });
  if (policy) return problem("policies", policy);
  const pct = wholeNumber(form.birthdayPct);
  if (!(pct >= 1 && pct <= 100)) return problem("rewards", "The birthday discount must be a whole number from 1 to 100.");
  const stamps = wholeNumber(form.stampsRequired);
  if (!(stamps >= 1 && stamps <= MAX_LOYALTY_STAMPS)) return problem("rewards", `The stamps for a reward must be a whole number from 1 to ${MAX_LOYALTY_STAMPS}.`);
  return null;
}

/** What's wrong with the form, or null when it can be saved */
export const settingsProblem = (form: SettingsForm): string | null => settingsProblemIn(form)?.message ?? null;

export const fromForm = (form: SettingsForm): SalonSettings => ({
  downpayment_amount: wholeNumber(form.downpayment),
  payment_methods: form.methods,
  birthday_discount_pct: wholeNumber(form.birthdayPct),
  loyalty_stamps_required: wholeNumber(form.stampsRequired),
  booking_hold_minutes: wholeNumber(form.holdMinutes),
  booking_min_notice_hours: wholeNumber(form.noticeHours),
  booking_max_advance_days: wholeNumber(form.advanceDays),
  booking_reminders_enabled: form.reminders,
  rebook_nudge_days: wholeNumber(form.rebookDays),
  change_window_hours: wholeNumber(form.changeWindowHours),
  late_fee_1_minutes: wholeNumber(form.lateFee1Minutes),
  late_fee_1_amount: wholeNumber(form.lateFee1Amount),
  late_fee_2_minutes: wholeNumber(form.lateFee2Minutes),
  late_fee_2_amount: wholeNumber(form.lateFee2Amount),
  late_cancel_minutes: wholeNumber(form.lateCancelMinutes),
});
