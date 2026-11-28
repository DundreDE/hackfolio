export type Milestone = {
  date: string;
  type: "feat" | "fix" | "event";
  message: string;
  project?: string;
};

export const timeline: Milestone[] = [
  { date: "2026-11", type: "feat", message: "Built this portfolio" },
  {
    date: "2026-10",
    type: "feat",
    message: "Built my own flashcard trainer",
    project: "Vocabulator",
  },
  {
    date: "2026-09",
    type: "feat",
    message: "Built my first PCB, an hackpad",
  },
  {
    date: "2026-09",
    type: "event",
    message: "Joined Hackclub, most amazing community of all time.",
  },
];
