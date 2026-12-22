<script lang="ts">
  import { CODE, SANS } from "./theme"

  type Props = { right: number; y: number; kind?: string }

  let { right, y, kind = "" }: Props = $props()
</script>

<text x={right} {y} fill={CODE} font-family={SANS} font-style="italic" font-size="8.75" text-anchor="end">{kind}</text>
