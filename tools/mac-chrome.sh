#!/bin/bash
# Runs an independent headless Chrome with no shared profile or open CDP socket.
set -eu
macport=${SHIOMI_TESTPORT:-46891}
localport=${SHIOMI_LOCALPORT:-46791}
exec ssh -o BatchMode=yes -o ConnectTimeout=6 -o ExitOnForwardFailure=yes -o ServerAliveInterval=35 -T -R "127.0.0.1:$macport:127.0.0.1:$localport" "${SHIOMI_MAC:?Set SHIOMI_MAC to the test Mac SSH alias}" '
 set -eu
 userdir=$(mktemp -d -t shiomi-browser-test)
 trap '"'"'rm -rf -- "$userdir"'"'"' EXIT
 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-first-run --no-default-browser-check --disable-background-networking --disable-sync --no-startup-window --mute-audio --remote-debugging-pipe --lang=ja --user-data-dir="$userdir" --disable-component-update 3<&0 4>&1 </dev/null >/dev/null
' <&3 >&4
