import { projects } from "@/data/projects";
import { timeline } from "@/data/timeline";
import { shortHash } from "./hash";

const STATE: Record<string, { label: string; running: boolean; code: number }> =
  {
    wip: { label: "Working on it (wip)", running: false, code: 0 },
    live: { label: "Up(live)", running: true, code: 0 },
    aborted: { label: "Exited (1) aborted", running: false, code: 1 },
  };

function stateOf(status: string) {
  return STATE[status] ?? { label: status, running: false, code: 0 };
}
function formatDate(d: string) {
  const [y, m] = d.split("-").map(Number);
  return new Date(y, m - 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function createdOf(shortName: string) {
  const entries = timeline.filter((t) => t.project === shortName);
  return entries.length ? formatDate(entries[entries.length - 1].date) : "-";
}

function findProject(name?: string) {
  return projects.find((p) => p.short_name === name);
}

function Table({ rows }: { rows: typeof projects }) {
  return (
    <div className="overflow-x-auto whitespace-pre">
      <p>
        {"Container ID".padEnd(15)}
        {"NAME".padEnd(16)}
        {"STATUS".padEnd(24)}CREATED
      </p>
      {rows.map((p) => {
        const s = stateOf(p.status);
        return (
          <p key={p.short_name}>
            <span className="text-yellow-400">
              {shortHash(p.short_name).padEnd(15)}
            </span>
            <span>{p.short_name.padEnd(16)}</span>
            <span
              className={
                s.running
                  ? "text-green-400"
                  : s.code
                    ? "text-red-400"
                    : "text-green-400"
              }
            >
              {s.label.padEnd(24)}
            </span>
            {createdOf(p.short_name)}
          </p>
        );
      })}
    </div>
  );
}

export function docker(args: string[]) {
  const [sub, ...rest] = args;

  switch (sub) {
    case "ps": {
      const all = rest.includes("-a");
      const rows = all
        ? projects
        : projects.filter((p) => stateOf(p.status).running);
      if (!rows.length) return "no running containers. try docker ps -a";
      return <Table rows={rows} />;
    }

    case "images": {
      const counts = new Map<string, number>();
      projects.forEach((p) =>
        p.stack.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)),
      );
      const sorted = [...counts].sort((a, b) => b[1] - a[1]);
      return (
        <div className="overflow-x-auto whitespace-pre">
          <p>
            {"REPOSITORY".padEnd(20)}
            {"IMAGE ID".padEnd(12)}USED IN
          </p>
          {sorted.map(([tech, n]) => (
            <p key={tech}>
              <span className="text-cyan-400">
                {tech.toLowerCase().padEnd(20)}
              </span>
              <span className="text-yellow-400">
                {shortHash(tech).padEnd(12)}
              </span>
              {n} project{n > 1 ? "s" : ""}
            </p>
          ))}
        </div>
      );
    }

    case "logs": {
      if (!rest[0]) return '"docker logs" requires exactly 1 argument.';
      const p = findProject(rest[0]);
      if (!p) return `Error: No such container: ${rest[0]}`;
      const entries = timeline
        .filter((t) => t.project === p.short_name)
        .reverse();
      if (!entries.length) return "no logs yet.";
      return (
        <div>
          {entries.map((t) => (
            <p key={t.date + t.message}>
              <span>{t.date}</span> <span>{t.type}</span> {t.message}
            </p>
          ))}
        </div>
      );
    }

    case "inspect": {
      if (!rest[0]) return '"docker inspect" requires at least 1 argument.';
      const p = findProject(rest[0]);
      if (!p) return `Error: No such object: ${rest[0]}`;
      const json = {
        Id: shortHash(p.short_name),
        Name: p.name,
        State: { Status: p.status, Runnning: stateOf(p.status).running },
        Created: createdOf(p.short_name),
        Config: { Description: p.description, Stack: p.stack },
        Links: p.links.map((l) => l.href),
      };
      return <pre>{JSON.stringify(json, null, 2)}</pre>;
    }

    default:
      return (
        <div>
          <p> Usage: docker COMMAND</p>
          <p className="pl-4">ps [-a] List running (or all) projects</p>
          <p className="pl-4">images List my tech stack</p>
          <p className="pl-4">logs NAME Show the history of a project</p>
          <p className="pl-4">inspect NAME Show all details of a project</p>
        </div>
      );
  }
}
