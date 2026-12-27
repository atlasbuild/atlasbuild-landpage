import { z } from "zod";

/** Opções de cada pergunta fechada. Os textos ficam em `chat.steps` nos dicionários. */
export const CHOICES = {
  problem: ["spreadsheet", "tools", "support", "numbers", "legacy", "idea"],
  sector: [
    "construction",
    "services",
    "retail",
    "health",
    "finance",
    "industry",
    "tech",
    "other",
  ],
  overrun: ["during", "end", "unknown"],
  people: ["one", "two_three", "four_six", "seven_plus"],
  hours: ["one_two", "three_five", "six_ten", "over_ten", "unknown"],
  tried: ["never", "abandoned", "partial", "vendor"],
  urgency: ["now", "quarter", "exploring"],
} as const;

export type Problem = (typeof CHOICES.problem)[number];

/** Avisa o chat de que o problema já foi escolhido em outro ponto da página. */
export const PROBLEM_EVENT = "atlas:problem";

export type ChoiceStep = keyof typeof CHOICES;
export type ContactStep = "name" | "company" | "email" | "phone";
export type TextStep = "detail" | ContactStep;
export type Step = ChoiceStep | TextStep;
export type Answers = Partial<Record<Step, string>>;

export const CONTACT_STEPS: readonly ContactStep[] = [
  "name",
  "company",
  "email",
  "phone",
];
export const OPTIONAL_STEPS: readonly Step[] = ["detail", "company", "phone"];

export function isChoiceStep(step: Step): step is ChoiceStep {
  return step in CHOICES;
}

/** Perguntas que se aplicam a quem respondeu `answers`, em ordem. */
export function stepsFor(answers: Answers): Step[] {
  const isIdea = answers.problem === "idea";
  const steps: Step[] = ["problem", "sector"];
  if (!isIdea) {
    if (answers.sector === "construction") steps.push("overrun");
    steps.push("people", "hours", "tried");
  }
  return [...steps, "urgency", "detail", ...CONTACT_STEPS];
}

const PEOPLE: Record<string, [number, number | null]> = {
  one: [1, 1],
  two_three: [2, 3],
  four_six: [4, 6],
  seven_plus: [7, null],
};
const HOURS: Record<string, [number, number | null]> = {
  one_two: [1, 2],
  three_five: [3, 5],
  six_ten: [6, 10],
  over_ten: [10, null],
};
const WEEKS_PER_MONTH = 52 / 12;
const SMALL_HOURS_PER_MONTH = 10;

export type HoursEstimate = { min: number; max: number | null };

/** Horas por mês, só com o que a pessoa informou. `max` nulo = faixa aberta. */
export function estimateHours(answers: Answers): HoursEstimate | null {
  const people = PEOPLE[answers.people ?? ""];
  const hours = HOURS[answers.hours ?? ""];
  if (!people || !hours) return null;
  const max =
    people[1] === null || hours[1] === null ? null : people[1] * hours[1];
  return {
    min: Math.round(people[0] * hours[0] * WEEKS_PER_MONTH),
    max: max === null ? null : Math.round(max * WEEKS_PER_MONTH),
  };
}

export type Note = "abandoned" | "small" | "construction";

export function notesFor(answers: Answers): Note[] {
  const notes: Note[] = [];
  const hours = estimateHours(answers);
  if (answers.tried === "abandoned") notes.push("abandoned");
  if (hours?.max != null && hours.max <= SMALL_HOURS_PER_MONTH)
    notes.push("small");
  if (answers.sector === "construction") notes.push("construction");
  return notes;
}

const TEXT_SCHEMAS = {
  detail: z.string().trim().max(600, "tooLong"),
  name: z.string().trim().min(2, "name").max(100, "tooLong"),
  company: z.string().trim().max(100, "tooLong"),
  email: z.string().trim().max(200, "tooLong").email("email"),
  phone: z
    .string()
    .trim()
    .max(30, "phone")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return value === "" || (digits >= 10 && digits <= 15);
    }, "phone"),
} satisfies Record<TextStep, z.ZodType<string>>;

export type TextError = "name" | "email" | "phone" | "tooLong";

export function validateText(
  step: TextStep,
  value: string,
): { value: string } | { error: TextError } {
  const parsed = TEXT_SCHEMAS[step].safeParse(value);
  return parsed.success
    ? { value: parsed.data }
    : { error: parsed.error.issues[0].message as TextError };
}

export const diagnosticSchema = z.object({
  problem: z.enum(CHOICES.problem),
  sector: z.enum(CHOICES.sector),
  overrun: z.enum(CHOICES.overrun).optional(),
  people: z.enum(CHOICES.people).optional(),
  hours: z.enum(CHOICES.hours).optional(),
  tried: z.enum(CHOICES.tried).optional(),
  urgency: z.enum(CHOICES.urgency),
  ...TEXT_SCHEMAS,
  /** Campo invisível: só robô preenche. */
  website: z.string().max(200).default(""),
});

export type SendResult = { ok: true } | { ok: false; reason: "rate" | "error" };
