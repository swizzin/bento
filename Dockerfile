# The page is static files, and this image is only those files: no server, no
# shell, nothing that runs. s5n's own image copies /bento out of it at build
# time and the dashboard's API serves it, so a box runs one pod for the
# dashboard, not two.
#
# The build stage runs on the builder's own platform (the output is the same
# files for every architecture), and the final stage has no RUN, so a
# multi-architecture build needs no emulation.
FROM --platform=$BUILDPLATFORM node:26.13.1-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS build
WORKDIR /app
RUN npm install --global pnpm@12.24.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM scratch
COPY --from=build /app/build /bento
