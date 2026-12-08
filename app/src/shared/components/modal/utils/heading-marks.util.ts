/** The heading's marks for its look: on the cover, or centred under it. Absent when false. */
export function headingMarks(onCover: boolean | undefined, centred: boolean | undefined) {
  return { "data-on-cover": onCover || undefined, "data-centred": centred || undefined };
}
