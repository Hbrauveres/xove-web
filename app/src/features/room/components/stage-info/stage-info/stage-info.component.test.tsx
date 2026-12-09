import { render, renderHook, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, beforeEach } from "vitest";
import { IN_PAGE } from "@testing/factories/cut-name.factory";
import { aMe, aSharer } from "../../../../../testing/factories/sharer.factory";
import { useHearing } from "../../../hooks/use-hearing.hook";
import { aRoomHearing, hearsEveryone } from "@testing/factories/room-hearing.factory";
import { useStage } from "../../../hooks/use-stage.hook";
import { StageInfo } from "./stage-info.component";
import { installFakeApi } from "../../../../../testing/fakes/api.fake";
import { lastRoom } from "../../../../../testing/fakes/livekit.fake";
import { onFakeClock } from "../../../../../testing/factories/clock.factory";
import { member, connected, renderStage } from "../../../../../testing/factories/stage-steps.factory";
describe("the row under the stage", () => {
  it("says who's on the stage, and holds the other streams", () => {
    const sharers = [aSharer(), aSharer({ id: "P0000003", name: "Ana", kinds: ["camera"] })];
    const stage = renderHook(() => useStage(sharers)).result.current;
    const hearing = renderHook(() => useHearing(sharers, stage.big?.person.id ?? null)).result.current;
    render(<StageInfo meId="P0000999" sharers={sharers} stage={stage} hearing={hearing} places={6} free={4} />);
    expect(screen.getByText("Bruno", IN_PAGE)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Also live" })).toBeInTheDocument();
  });

  it("opens the stage's popup in one place from the face and the name: over the row, lined up with it", async () => {
    installFakeApi();
    const sharers = [aSharer()];
    const stage = renderHook(() => useStage(sharers)).result.current;
    const hearing = renderHook(() => useHearing(sharers, stage.big?.person.id ?? null)).result.current;
    const { container } = render(
      <MemoryRouter initialEntries={["/room"]}>
        <StageInfo meId="P0000999" sharers={sharers} stage={stage} hearing={hearing} places={6} free={5} />
      </MemoryRouter>,
    );
    const row = container.firstElementChild as HTMLElement;
    row.getBoundingClientRect = () =>
      ({ left: 24, top: 560, right: 1256, bottom: 640, width: 1232, height: 80 }) as DOMRect;
    const user = userEvent.setup();
    const placeAfter = async (press: HTMLElement) => {
      await user.click(press);
      const popup = await screen.findByRole("dialog");
      const at = { left: popup.style.left, top: popup.style.top };
      await user.keyboard("{Escape}");
      return at;
    };

    const name = screen.getByRole("button", { name: "Bruno" });
    const fromName = await placeAfter(name);
    const face = row.querySelector<HTMLElement>("button[aria-hidden='true']");
    const fromFace = await placeAfter(face as HTMLElement);

    expect(fromName).toEqual({ left: "24px", top: "552px" });
    expect(fromFace).toEqual(fromName);
  });

  it("rings the stage's face green while I hear them talk, not while I muted them", () => {
    const theirs = [aSharer({ hasVoice: true, speaking: true })];
    const stage = renderHook(() => useStage(theirs)).result.current;
    const muted = aRoomHearing({ hearOf: () => ({ ...hearsEveryone(), voice: { volume: 1, muted: true } }) });
    const { container, rerender } = render(
      <StageInfo meId="P0000999" sharers={theirs} stage={stage} hearing={aRoomHearing()} places={6} free={5} />,
    );
    expect(container.querySelector("[data-talking]")).not.toBeNull();
    rerender(<StageInfo meId="P0000999" sharers={theirs} stage={stage} hearing={muted} places={6} free={5} />);
    expect(container.querySelector("[data-talking]")).toBeNull();
    expect(container.querySelector("[data-ring]")).not.toBeNull();
  });

  it("rings my own face on the stage green while my voice is sent, never from someone else's", () => {
    const mine = [aSharer({ isMe: true })];
    const stage = renderHook(() => useStage(mine)).result.current;
    const hearing = renderHook(() => useHearing(mine, stage.big?.person.id ?? null)).result.current;
    const { container, rerender } = render(
      <StageInfo meId="P0000999" sharers={mine} stage={stage} hearing={hearing} places={6} free={5} meTalking />,
    );
    expect(container.querySelector("[data-talking]")).not.toBeNull();
    const theirs = [aSharer()];
    const theirStage = renderHook(() => useStage(theirs)).result.current;
    rerender(
      <StageInfo meId="P0000999" sharers={theirs} stage={theirStage} hearing={hearing} places={6} free={5} meTalking />,
    );
    expect(container.querySelector("[data-talking]")).toBeNull();
  });

  it("hands my speaking to my own preview while someone else is on the stage", () => {
    const sharers = [aSharer(), aMe()];
    const stage = renderHook(() => useStage(sharers)).result.current;
    const hearing = renderHook(() => useHearing(sharers, stage.big?.person.id ?? null)).result.current;
    render(
      <StageInfo meId="P0000999" sharers={sharers} stage={stage} hearing={hearing} places={6} free={4} meTalking />,
    );
    const mine = screen.getByRole("button", { name: /^Watch You/ }).closest("li");
    expect(mine).toHaveAttribute("data-talking");
  });
});

// The wiring: the stage over the real room session, its steps in testing/factories/stage-steps.
describe("room: under the stage", () => {
  beforeEach(() => {
    onFakeClock();
  });

  it("invites someone to go live on an empty stage, naming who's here", async () => {
    installFakeApi({ me: member() });
    renderStage();
    await connected();
    expect(await screen.findByText("Nobody else is here yet.")).toBeInTheDocument();

    act(() => {
      lastRoom().join("P0000003", "Ana");
      lastRoom().join("P0000007", "Bruno");
    });

    expect(screen.getByRole("heading", { name: "Nobody is sharing yet" })).toBeInTheDocument();
    expect(await screen.findByText("Ana and Bruno are here.")).toBeInTheDocument();
  });
});
