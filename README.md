# Fastfetch logos for narrow terminals

Try a lighthouse in a 60-column split pane. Harbor takes 13 columns plus a 3-column gap, leaving 44 columns for labels and values. The seven drawings use printable ASCII and fit in plain text dotfiles.

```text
      ^         OS: [hidden]
     /_\        Kernel: [hidden]
  -- |*| --     Shell: [hidden]
    _|_|_       Terminal: [hidden]
     / \        Uptime: [hidden]
    / o \
   /  _  \
~~/__|_|__\~~
```

[Terminal transcript](terminal.txt) from Fastfetch 2.72.0 on Windows x86_64. The recording omits ANSI control sequences and replaces machine-specific values with `[hidden]`.

## Try a logo once

Install [Fastfetch](https://github.com/fastfetch-cli/fastfetch) and open a terminal at the root of this repository. The first command uses the embedded color drawing. The second reads the plain text file literally. Neither command changes your startup config.

```sh
fastfetch --config ./configs/harbor.jsonc --show-errors
fastfetch --config ./configs/harbor.jsonc --logo-type file-raw --logo ./logos/harbor.txt --show-errors
```

## Choose a size

The space left for modules includes labels, separators and values. Allow extra room if your terminal uses a wide font for any module text.

| Design | Width × height | Columns left in an 80-column pane | Plain drawing | Standalone color config |
| --- | ---: | ---: | --- | --- |
| Harbor | 13 × 8 | 64 | [harbor.txt](logos/harbor.txt) | [harbor.jsonc](configs/harbor.jsonc) |
| Pixel | 14 × 8 | 63 | [pixel.txt](logos/pixel.txt) | [pixel.jsonc](configs/pixel.jsonc) |
| Nori | 15 × 7 | 62 | [nori.txt](logos/nori.txt) | [nori.jsonc](configs/nori.jsonc) |
| Escape | 19 × 8 | 58 | [escape.txt](logos/escape.txt) | [escape.jsonc](configs/escape.jsonc) |
| Liftoff | 24 × 12 | 53 | [liftoff.txt](logos/liftoff.txt) | [liftoff.jsonc](configs/liftoff.jsonc) |
| Moonrise | 36 × 11 | 41 | [moonrise.txt](logos/moonrise.txt) | [moonrise.jsonc](configs/moonrise.jsonc) |
| Night Shift | 39 × 11 | 38 | [night-shift.txt](logos/night-shift.txt) | [night-shift.jsonc](configs/night-shift.jsonc) |

To check a different pane width, pass the terminal width and the space you need for the longest line of system information to [fit.mjs](fit.mjs). It lists every match, widest first. Node.js is only needed for these helper scripts.

```console
$ node fit.mjs 60 44
13x8  44 columns left  ./configs/harbor.jsonc
```

In a Linux shell, `node fit.mjs "$(tput cols)" 44` checks the current pane. If long lines wrap, choose a narrower logo or widen the pane.

## Keep your dotfiles and modules

1. Make a working copy of your usual Fastfetch config called `my-test.jsonc` in a scratch directory. Keep the original untouched.
2. In the working copy, replace only the top-level `logo` object with the one from your chosen JSONC file. Keep your existing `modules` array. Each color drawing lives inside `logo.source`, so the config works without the TXT file.
3. To recolor Harbor's lamp, rays and window, change `logo.color["2"]` from `#FFD166` to `#FF8A65`. The `$2` markers select these details. Keep the leading spaces and doubled backslashes in the JSON string.
4. In the scratch directory, run `fastfetch --config ./my-test.jsonc --show-errors`. Check alignment in your smallest pane before adopting the change in your dotfiles.

If you see literal color markers, check that the embedded logo uses `"type": "data"`. Use `file-raw` for plain TXT files. See [Fastfetch logo options](https://github.com/fastfetch-cli/fastfetch/wiki/Logo-options).

## Verify locally

Run the checks with Node.js 18 or newer. They use built-in modules only. Set `FASTFETCH_BIN` to the full path of Fastfetch if it is outside your PATH.

```sh
node test.mjs
node test.mjs --run
node test.mjs --transcript
```

- The static check compares each TXT and JSONC pair, measures the drawing, validates the color markers and tests the width picker at 59, 60 and 80 columns.
- `--run` renders each drawing twice with Fastfetch. It checks every row in both modes and checks RGB output in embedded mode.
- `--transcript` runs the same checks and prints a redacted Harbor session. It expects the five standard English labels shown above. If a label differs, the check stops before printing its value.

The recorded run used Node.js 25.6.1 on Windows. Linux output depends on the local Fastfetch build and terminal.

## Attribution and reuse

The original [six ASCIIART.PRO examples](https://asciiart.pro/fastfetch-logos) are Pixel, Nori, Escape, Liftoff, Moonrise and Night Shift. Their original permission follows.

> You may use, modify and redistribute the six example drawings and their configs free of charge. This permission covers only the examples in this repository. Other artwork and paid packs on ASCIIART.PRO have separate terms.

You can download Harbor and use it in your own Fastfetch setup for free. The scripts run locally with Node.js and do not make network requests. No paid artwork is included.
