import Me from "@/app/components/Me";
import { projects } from "@/data/projects";
import { timeline } from "@/data/timeline";
import type { ReactNode } from "react";
import { docker } from "./docker";
import { shortHash } from "./hash";
import { StatsCommand } from "./stats";

type Command = {
  desc: string;
  run: (args: string[]) => ReactNode;
  complete?: (args: string[]) => string[];
  hidden?: boolean;
};

const withHash = timeline.map((m) => ({
  ...m,
  hash: shortHash(m.date + m.message),
}));

function formatDate(d: string) {
  const [y, m] = d.split("-").map(Number);
  return new Date(y, m - 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

const typeColor: Record<string, string> = {
  feat: "text-green-400",
  fix: "text-red-400",
  event: "text-green-400",
};

export const commands: Record<string, Command> = {
  help: {
    desc: "Show all commands",
    run: () => (
      <ul>
        {Object.entries(commands)
          .filter(([, c]) => !c.hidden)
          .map(([name, c]) => (
            <li key={name}>
              <span className="text-green-400">{name}</span> - {c.desc}
            </li>
          ))}
      </ul>
    ),
  },
  cat: {
    desc: "",
    hidden: true,
    run: ([file]) => {
      if (!file) return "cat: missing file";

      switch (file) {
        case ".env":
          return (
            <div>
              <p>ANTHROPIC_API_KEY=sk-42ohbiu124b8idb12</p>
            </div>
          );
        default:
          return `cat: ${file}: No such file or directory`;
      }
    },
  },
  rm: {
    desc: "",
    hidden: true,
    run: () => "No no you don't delete this.",
  },
  whoami: {
    desc: "About me",
    run: () =>
      "I am Jakob an 14 year guy from Germany. I love to build web projects",
  },
  42: {
    desc: "",
    hidden: true,
    run: () => "The Answer!",
  },
  me: {
    desc: "A picture from me",
    run: () => (
      <>
        <Me />
      </>
    ),
  },
  contact: {
    desc: "My GitHub.",
    run: () => (
      <ul>
        <a
          href="https://github.com/dundrede"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          GitHub
        </a>
      </ul>
    ),
  },

  git: {
    desc: "git log shows my timeline",
    complete: () => ["log", "log --oneline", "show"],
    run: ([sub, ...rest]) => {
      if (sub === "log" && rest[0] === "--oneline") {
        return (
          <ul>
            {withHash.map((m) => (
              <li key={m.hash}>
                <span className="text-yellow-400">{m.hash}</span>{" "}
                <span className={typeColor[m.type]}>{m.type}:</span> {m.message}
              </li>
            ))}
          </ul>
        );
      }

      if (sub === "log") {
        return (
          <div className="space-y-4">
            {withHash.map((m, i) => (
              <div key={m.hash}>
                <p>
                  <span className="text-yellow-400">commit {m.hash}</span>
                  {i === 0 && (
                    <span className="text-cyan-400"> (HEAD -&gt; main)</span>
                  )}
                </p>
                <p>Author: Jakob</p>
                <p>Date: {formatDate(m.date)}</p>
                <p className="mt-1 pl-4">
                  <span className={typeColor[m.type]}>{m.type}:</span>{" "}
                  {m.message}
                </p>
              </div>
            ))}
          </div>
        );
      }

      if (sub === "show") {
        const m = withHash.find((x) => x.hash.startsWith(rest[0] ?? "-"));
        if (!m) return `fatal: bad object ${rest[0] ?? ""}`;
        return (
          <div>
            <p className="text-yellow-400">commit {m.hash}</p>
            <p>Date: {formatDate(m.date)}</p>
            <p className="mt-1">
              {m.type}: {m.message}
            </p>
            {m.project && (
              <p className="mt-1"> run: ls {m.project}, for details</p>
            )}
          </div>
        );
      }

      return "usage: git log [--oneline] | git show <hash>";
    },
  },
  docker: {
    desc: "My projects as containers (try docker ps -a)",
    run: (args) => docker(args),
  },
  ls: {
    desc: "List projects and ls <projectname> for a closer look",
    complete: () => projects.map((p) => p.short_name),
    run: ([short_name]) => {
      if (!short_name) {
        return (
          <ul>
            {projects.map((p) => (
              <li key={p.short_name}>
                <span className="text-cyan-400">{p.short_name}</span> [
                {p.status}] - {p.description}
              </li>
            ))}
          </ul>
        );
      }
      const p = projects.find((x) => x.short_name === short_name);
      if (!p) return `project not found: ${short_name}`;
      return (
        <div>
          <div className="text-cyan-400">{p.name}</div>
          <div>{p.description}</div>
          <div>Techstack: {p.stack.join(", ")}</div>
          {p.links.map((l) => (
            <div key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {l.label}
              </a>
            </div>
          ))}
        </div>
      );
    },
  },
  stats: {
    desc: "My coding stats from today",
    run: () => (
      <>
        <StatsCommand />
      </>
    ),
  },
  skills: {
    desc: "What are my skills?",
    run: () =>
      "My skills: Python, HTML, JS, TS, CSS, Tailwind CSS, Next.js, React, Vercel, Git/Github.",
  },
};

export function execute(input: string): ReactNode {
  const [name, ...args] = input.trim().split(/\s+/);
  const cmd = commands[name];
  return cmd ? cmd.run(args) : `command not found: ${name}`;
}
