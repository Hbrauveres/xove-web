import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import type { StoredComment } from "@testing/fakes/comment-api.fake";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileComments } from "./profile-comments.component";

const MARINA = "P0000002";
const GABI = "P0000003";
/** A comment as the fake API keeps it, left just now. */
const aComment = (c: Omit<StoredComment, "at">): StoredComment => ({ ...c, at: new Date().toISOString() });

function room({ admin = false } = {}) {
  const server = installFakeApi({ me: aUser({ status: "MEMBER", code: MY_CODE, name: "Me", admin }) });
  server.profiles = [aProfile({ code: MARINA, name: "Marina" }), aProfile({ code: GABI, name: "Gabriela" })];
  return server;
}

it("leaves a comment from a button that opens the box, and shows it with a plain count", async () => {
  room();
  render(<ProfileComments code={MARINA} ownerName="Marina" mine={false} />);

  expect(await screen.findByText("No comments yet.")).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Leave a comment" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Write something to Marina…" }), "Same time next week?");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  const card = screen.getByRole("region", { name: "Comments" });
  expect(await within(card).findByRole("article", { name: "Me's comment" })).toHaveTextContent("Same time next week?");
  expect(within(card).getByText("1")).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("answers a comment under it, one level deep", async () => {
  const server = room();
  server.comments.push(aComment({ code: "C1", owner: MARINA, author: GABI, replyTo: null, text: "Friday?" }));
  render(<ProfileComments code={MARINA} ownerName="Marina" mine={false} />);

  await userEvent.click(await screen.findByRole("button", { name: "Reply" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Reply to Gabriela…" }), "Count me in");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(await screen.findByText("Count me in")).toBeInTheDocument();
  expect(server.comments.at(-1)).toMatchObject({ replyTo: "C1", text: "Count me in" });
});

it("deletes only after asking, and only what I may delete", async () => {
  const server = room();
  server.comments.push(
    aComment({ code: "C1", owner: MARINA, author: GABI, replyTo: null, text: "not mine" }),
    aComment({ code: "C2", owner: MARINA, author: MY_CODE, replyTo: null, text: "mine" }),
  );
  render(<ProfileComments code={MARINA} ownerName="Marina" mine={false} />);

  const theirs = await screen.findByRole("article", { name: "Gabriela's comment" });
  expect(within(theirs).queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  await userEvent.click(
    within(screen.getByRole("article", { name: "Me's comment" })).getByRole("button", { name: "Delete" }),
  );
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("not mine")).toBeInTheDocument();
  expect(screen.queryByText("mine")).not.toBeInTheDocument();
});

it("on my own, turns them off for everyone and back on", async () => {
  const server = room();
  server.comments.push(aComment({ code: "C1", owner: MY_CODE, author: GABI, replyTo: null, text: "kept" }));
  render(<ProfileComments code={MY_CODE} ownerName="Me" mine />);

  await userEvent.click(await screen.findByRole("button", { name: "Comment options" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Turn comments off" }));
  expect(await screen.findByText(/Comments are off/)).toBeInTheDocument();
  expect(screen.queryByText("kept")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Leave a comment" })).not.toBeInTheDocument();
  expect(server.commentsOff.has(MY_CODE)).toBe(true);

  await userEvent.click(screen.getByRole("button", { name: "Comment options" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Turn comments on" }));
  expect(await screen.findByText("kept")).toBeInTheDocument();
});

it("shows no options on someone else's, and says when theirs are off", async () => {
  const server = room();
  server.commentsOff.add(MARINA);
  render(<ProfileComments code={MARINA} ownerName="Marina" mine={false} />);

  expect(await screen.findByText("Comments are off.")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Comment options" })).not.toBeInTheDocument();
});
