import type { BannerLook, Me, PersonResult, Profile, ProfileUpdate } from "@services/xove-api-service";
import { aProfile } from "../factories/profile.factory";
import { MY_CODE } from "../factories/person-code.factory";

type Reply = { status: number; body?: unknown };

export type FakeServer = {
  me: Me | null;
  profiles: Profile[];
  nameChangesLeft: number;
  nextNameChangeAt: string | null;
};

/** The profile endpoints: reading members', changing mine, the search. */
export function profileRoute(server: FakeServer, method: string, path: string, body: unknown): Reply | null {
  const mine = () => myProfileOf(server);
  const myAnswer = () => ({
    status: 200,
    body: { profile: mine(), nameChangesLeft: server.nameChangesLeft, nextNameChangeAt: server.nextNameChangeAt },
  });
  const replaceMine = (changes: Partial<Profile>) => {
    const next = { ...mine(), ...changes };
    server.profiles = [...server.profiles.filter((p) => p.code !== MY_CODE), next];
    if (server.me) server.me = { ...server.me, name: next.name, picture: next.picture };
  };
  const search = path.match(/^\/api\/people\?q=(.*)$/);
  if (method === "GET" && search)
    return { status: 200, body: searchPeople(server.profiles, decodeURIComponent(search[1] ?? "")) };
  const person = path.match(/^\/api\/people\/(\w+)$/);
  if (method === "GET" && person) {
    const found = person[1] === MY_CODE ? mine() : server.profiles.find((p) => p.code === person[1]);
    return found
      ? { status: 200, body: found }
      : { status: 404, body: { status: 404, detail: "No one has this code" } };
  }
  if (path === "/api/me/profile" && method === "GET") return myAnswer();
  if (path === "/api/me/profile" && method === "PUT") {
    const update = body as ProfileUpdate;
    const renamed = update.name !== mine().name;
    if (renamed && server.nameChangesLeft === 0) {
      return { status: 429, body: { status: 429, detail: "You've changed your name 3 times in 30 minutes." } };
    }
    if (renamed) server.nameChangesLeft -= 1;
    const previousNames = renamed ? [mine().name, ...mine().previousNames].slice(0, 5) : mine().previousNames;
    replaceMine({ name: update.name, about: update.about || null, accounts: update.accounts, previousNames });
    return myAnswer();
  }
  if (path === "/api/me/previous-names/hide" && method === "POST") {
    const { name } = body as { name: string };
    replaceMine({ previousNames: mine().previousNames.filter((n) => n !== name) });
    return myAnswer();
  }
  if (path === "/api/me/previous-names/hide-all" && method === "POST") {
    replaceMine({ previousNames: [] });
    return myAnswer();
  }
  if (path === "/api/me/banner-look" && method === "PUT") {
    const look = body as BannerLook;
    replaceMine({ bannerShows: look.shows, bannerColours: look.colours ?? mine().bannerColours ?? null });
    return myAnswer();
  }
  const image = path.match(/^\/api\/me\/(picture|banner)$/);
  if (image && (method === "PUT" || method === "DELETE")) {
    const kind = image[1] as "picture" | "banner";
    // In a browser (the e2e harness) the image is kept as an address of its own, so it shows.
    const file = body && typeof body === "object" && "file" in body ? body.file : null;
    const kept = file instanceof Blob && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : null;
    const address = method === "PUT" ? (kept ?? `/api/people/${MY_CODE}/${kind}?v=${Date.now()}`) : null;
    // As the API: a new banner picture shows; without one, the kept colours do.
    const shows = address ? "image" : mine().bannerColours ? "colours" : null;
    replaceMine(kind === "banner" ? { banner: address, bannerShows: shows } : { picture: address });
    return myAnswer();
  }
  return null;
}

/** My profile as the fake keeps it: from /api/me until a test or a save sets one. */
const myProfileOf = (server: FakeServer): Profile =>
  server.profiles.find((p) => p.code === MY_CODE) ??
  aProfile({ code: MY_CODE, name: server.me?.name ?? "Member", picture: server.me?.picture ?? null });

/** The API's search, in short: a whole code, or a name's part from 2 characters, starts first. */
function searchPeople(profiles: Profile[], typed: string): PersonResult[] {
  const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const code = typed.replace(/-/g, "").toUpperCase();
  const byCode = profiles.find((p) => p.code === code);
  const result = (p: Profile) => ({ code: p.code, name: p.name, picture: p.picture });
  if (byCode) return [result(byCode)];
  const key = plain(typed.trim());
  if ([...key].length < 2) return [];
  const holding = profiles.filter((p) => plain(p.name).includes(key));
  const starts = holding.filter((p) => plain(p.name).startsWith(key));
  return [...starts, ...holding.filter((p) => !starts.includes(p))].slice(0, 20).map(result);
}
