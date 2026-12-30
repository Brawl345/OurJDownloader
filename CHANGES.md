## Unreleased

- Add large Click'n'Load packages to the link basket much faster
- Fix links getting lost when several are added at the same time or while others are being sent
- Fix packages being sent twice when an earlier attempt failed halfway
- Show the link basket in the popup while the devices are still loading
- Tidy up the popup and settings design
- Disable sending to offline devices
- Fix the logo being hard to see in dark mode

## v2.0.5

- Fix Click'n'Load on filecrypt.cc
- Remove leftover padding characters from decrypted links
- Require Firefox 142 or newer

## v2.0.4

- Fix session disconnects for real: the server answers dead sessions with `AUTH_FAILED` (not `TOKEN_INVALID`), which bypassed the entire recovery logic - now recovered with an automatic re-login

## v2.0.3

- Hopefully fix session disconnects again

## v2.0.2

- Fix session disconnects again
- Fix delete button functionality

## v2.0.1

- Fix session disconnects

## v2.0.0

- Rewrite with Vue
- Modernize design

## v1.0.0

- Initial release
