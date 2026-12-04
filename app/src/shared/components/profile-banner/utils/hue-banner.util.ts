/** No banner: the person's hue, darker than their face's, from dark to a little less. */
export const hueBanner = (hue: number) =>
  `linear-gradient(var(--banner-angle), hsl(${hue} 30% 18%), hsl(${hue} 35% 26%))`;
