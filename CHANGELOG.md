# Changelog

## 1.0.6

- Let visitors change the fictional order quantity and limit. Use singular wording for the first simulated fill.

## 1.0.5

- Reject missing or malformed block timestamps during readiness checks and before requesting swap quotes.
- Preview the Bob + Alice demo and ask before replacing an active simulation.

## 1.0.4

- Start in the simulator and explain the bid–ask spread before users switch to wallet trading.
- Update the ws dependency to 8.23.0.

## 1.0.3

- Correct the live-book WebMCP annotation to disclose rate-limit and cache maintenance writes, and mark externally sourced output as untrusted. Preserve the tool schema, route and wallet authority.
- Include the separate experimental native ETH lab already on main, with its local-chain contracts and offline tests. It remains restricted to disposable test ETH on chain 31337.
- Refresh versioned installation instructions and distinguish current offline CI gates from the historical live-RPC checks.

## 1.0.2

- Return safe validation responses for invalid order and receipt requests, while keeping internal storage and Ethereum provider errors out of client responses.
- Keep Ethereum RPC integration checks available by explicit manual CI opt-in; routine pull-request and main-branch checks run without a live provider.
- Preserve the existing wallet and database schema while packaging the corrected Worker source.

## 1.0.1

- Harden release publishing by reading each artifact through one stable file handle, rejecting symbolic links and non-regular files, bounding size, and detecting changes during the read.
- Refresh the stable source package and installation instructions for the corrected publishing path.

## 1.0.0

- Publish a versioned source ZIP, source manifest and SHA-256 checksums with a fresh installation check on Windows and Linux.
- Provide the documented Alice and Bob local contract-fork workflow, signed limit orders, instant swaps, cancellation and reset instructions.
- Update the build tool and WebSocket dependency, preserve separate public and disposable-wallet builds, and grant the MIT license.
- Retain the existing mainnet application. Contract-fork tests and read-only mainnet checks do not claim a real-money transaction or an independent security audit.
