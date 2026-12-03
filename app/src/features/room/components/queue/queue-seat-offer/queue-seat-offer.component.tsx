import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import styles from "./queue-seat-offer.component.module.css";
import { useSecondsLeft } from "./hooks/use-seconds-left.hook";
import { useTurnTitle } from "./hooks/use-turn-title.hook";
import type { QueueSeatOfferProps } from "./types/queue-seat-offer.types";

/**
 * A seat is free for me: enter within the time, or cancel (Escape too). With no answer, the API
 * moves me to the end of the queue and offers the seat to the next person. The browser's own
 * modal dialog keeps the page behind it out of reach and focuses Enter room, its first button; Tab
 * goes round its two buttons; it stays
 * until the room moves on, opening again if the browser closes it.
 */
export function QueueSeatOffer({ seconds, onEnter, onCancel }: QueueSeatOfferProps) {
  const left = useSecondsLeft(seconds);
  useTurnTitle();
  return (
    <Modal
      title="It's your turn"
      size="sm"
      describedBy="seat-offer-text"
      keepOpen
      onCancel={onCancel}
      actions={
        <>
          <Button onClick={onEnter}>Enter room</Button>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </>
      }
    >
      <p id="seat-offer-text" className={styles.text}>
        A seat in the room is free for you. Enter within <strong>{left} seconds</strong>, or it goes to the next person
        and you go to the end of the line.
      </p>
    </Modal>
  );
}
