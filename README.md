# [yutongluo.com](https://yutongluo.com)

Personal website built with [terminal-resume](https://github.com/yutongluo/terminal-resume).

## Features

* Résumé content lives in [js/resume.json](js/resume.json), in [JSON Resume](https://jsonresume.org/) format
* whoami / experience / achievements as commands, plus a printable résumé
* Common *nix commands like ls, cd, cat, pwd are implemented for fun in [js/lib/shell.ts](js/lib/shell.ts)

## Building
Use Node.js 22.22.2+ on the 22.x line, 24.15+ on the 24.x line, or 26+.

`npm ci`, then `npm run dev`

`npm test` runs the tests.

## Packaging
`npm run zip` builds `dist/` and creates `website.zip` for upload to a static host.
