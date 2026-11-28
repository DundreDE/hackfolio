export type Milestone = {
  date: string;
  type: "feat" | "fix" | "event";
  message: string;
  project?: string;
};

export const timeline: Milestone[] = [
  { date: "2026-11", type: "feat", message: "built this portfolio" },
  {
    date: "2026-10",
    type: "feat",
    message: "built my own flashcard trainer",
    project: "Vocabulator",
  },
];
