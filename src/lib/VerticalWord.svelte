<script lang="ts">
  import { INK, POSTER } from "./theme"

  type Props = { text: string; baseline: number; y: number; size: number; from: "head" | "foot"; down?: boolean; fill?: string }

  let { text, baseline, y, size, from, down = false, fill = INK }: Props = $props()
</script>

<!-- One headline word reading upward, or downward with its tops to the
     right. "head" hangs it from y, "foot" stands it on y. -->
<text
  transform="translate({baseline},{y}) rotate({down ? 90 : -90})"
  {fill}
  font-family={POSTER}
  font-size={size}
  text-anchor={(from === "foot") !== down ? "start" : "end"}>{text}</text
>
