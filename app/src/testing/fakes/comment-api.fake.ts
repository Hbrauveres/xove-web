import type { Me, Profile, ProfileComment, ProfileComments } from "@services/xove-api-service";
import { MY_CODE } from "../factories/person-code.factory";

type Reply = { status: number; body?: unknown };

/** A comment as the fake keeps it: whose profile, who wrote it, which comment it answers. */
export type StoredComment = {
  code: string;
  owner: string;
  author: string;
  replyTo: string | null;
  text: string;
  at: string;
};

export type CommentServer = {
  me: Me | null;
  profiles: Profile[];
  /** Every comment, oldest first; tests add some directly. */
  comments: StoredComment[];
  /** The profiles whose owner turned comments off. */
  commentsOff: Set<string>;
};

const COMMENT_MAX = 500;
/** A fresh comment code, as the API draws one: one past the highest this server holds. */
const nextCode = (comments: StoredComment[]) => {
  const highest = Math.max(0, ...comments.map((c) => Number(c.code.slice(1)) || 0));
  return `C${String(highest + 1).padStart(7, "0")}`;
};

/** The comments endpoints, with the API's rules: 500 at most, one level, who deletes, off and on. */
export function commentRoute(server: CommentServer, method: string, path: string, body: unknown): Reply | null {
  const on = path.match(/^\/api\/people\/(\w+)\/comments$/);
  if (on && method === "GET") return { status: 200, body: commentsOf(server, on[1] ?? "") };
  if (on && method === "POST") {
    const owner = on[1] ?? "";
    if (server.commentsOff.has(owner)) return problem(409, "Comments are off on this profile.");
    const { text, replyTo } = body as { text: string; replyTo: string | null };
    const typed = text.trim();
    if (!typed) return problem(422, "A comment needs some text.");
    if ([...new Intl.Segmenter().segment(typed)].length > COMMENT_MAX)
      return problem(422, `A comment holds up to ${COMMENT_MAX} characters.`);
    const answered = replyTo ? server.comments.find((c) => c.code === replyTo && c.owner === owner) : null;
    if (replyTo && !answered) return problem(422, "That comment isn't on this profile.");
    server.comments.push({
      code: nextCode(server.comments),
      owner,
      author: MY_CODE,
      replyTo: answered ? (answered.replyTo ?? answered.code) : null,
      text: typed,
      at: new Date().toISOString(),
    });
    return { status: 200, body: commentsOf(server, owner) };
  }
  const one = path.match(/^\/api\/comments\/(\w+)$/);
  if (one && method === "DELETE") {
    const found = server.comments.find((c) => c.code === one[1]);
    if (!found) return problem(404, "No such comment.");
    if (!mayDelete(server, found))
      return problem(403, "Only its author, the profile's owner or an admin can delete a comment.");
    server.comments = server.comments.filter((c) => c.code !== found.code && c.replyTo !== found.code);
    return { status: 204 };
  }
  if (path === "/api/me/comments" && method === "PUT") {
    if ((body as { on: boolean }).on) server.commentsOff.delete(MY_CODE);
    else server.commentsOff.add(MY_CODE);
    return { status: 200, body: commentsOf(server, MY_CODE) };
  }
  return null;
}

const problem = (status: number, detail: string): Reply => ({ status, body: { status, detail } });

const mayDelete = (server: CommentServer, c: StoredComment) =>
  Boolean(server.me?.admin) || c.author === MY_CODE || c.owner === MY_CODE;

function commentsOf(server: CommentServer, owner: string): ProfileComments {
  if (server.commentsOff.has(owner)) return { on: false, count: 0, comments: [] };
  const all = server.comments.filter((c) => c.owner === owner);
  const view = (c: StoredComment, replies: ProfileComment[]): ProfileComment => {
    const author = server.profiles.find((p) => p.code === c.author);
    const name = author?.name ?? (c.author === MY_CODE ? (server.me?.name ?? "Member") : "Member");
    return {
      code: c.code,
      author: c.author,
      name,
      picture: author?.picture ?? null,
      text: c.text,
      at: c.at,
      canDelete: mayDelete(server, c),
      replies,
    };
  };
  const comments = all
    .filter((c) => c.replyTo === null)
    .map((c) =>
      view(
        c,
        all.filter((r) => r.replyTo === c.code).map((r) => view(r, [])),
      ),
    );
  return { on: true, count: all.length, comments };
}
