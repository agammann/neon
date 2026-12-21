# Neon

In the [Bob + Alice demo](https://neon.alx21.chatgpt.site), Alice offers 0.120 ETH. Bob buys 0.050 ETH for **162.50 USDT**, [leaving 0.070 ETH on the order](tests/demo.test.mjs#L18-L32). **The demo is simulated and needs no wallet or funds.**

From this checkout, run `python3 -m http.server 4318 --bind 127.0.0.1 --directory dist` with Python 3. Open `http://127.0.0.1:4318/` and check for **Bob + Alice demo** and **SIMULATED MARKET**. Inspect the two participant balances and order book. **Run Bob + Alice demo** starts a fresh simulation. Reload to start over. Stop the server with Ctrl+C.

Stay in the demo for fictional balances. **Wallet trading** loads a separate interface for real funds on the published app. The static server above supports the simulator only.

[Open Neon](https://neon.alx21.chatgpt.site) · [Trading guide](docs/trading.md) · [Testnet walkthrough](docs/testnet.md) · [Validation](VALIDATION.md) · [Build status](https://github.com/agammann/neon/actions/workflows/verify.yml)

Neon provides native ETH / USDT instant swaps through Uniswap v3 and a shared WETH / USDT limit order book settled through 0x. Funds remain in users' wallets until settlement. There is no Neon deposit account, withdrawal queue, or operator settlement key.

## Choose where to start

| Goal | Start here | Funds and network |
| --- | --- | --- |
| Explore matching concepts | Select **Bob + Alice demo** in the app | Synthetic balances in the current browser tab |
| Use the published app | [Open Neon](https://neon.alx21.chatgpt.site) and select **Wallet trading** in a wallet enabled browser | Real funds on Ethereum Mainnet, chain 1 |
| Try the Alice and Bob workflow | Run the local testnet below | Disposable funds on a local Ethereum fork, chain 31337 |
| Develop or operate Neon | [Development guide](docs/development.md) | Separate mainnet and test profiles |

The mainnet limit order book needs users to publish orders and other users to fill them. Posting a crossing order does not automatically match it. Instant swaps use existing Uniswap liquidity. WETH is the wrapped form of ETH used by limit orders; the app includes wrap and unwrap controls.

## Interactive local testnet

Install [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org/en/download) 24.19.0, and the pinned package manager. The v1 release is checked on Windows and Linux with this runtime.

```sh
npm install --global pnpm@11.19.0
git clone --branch v1.0.4 --depth 1 https://github.com/agammann/neon.git
cd neon
pnpm install --frozen-lockfile
pnpm testnet
```

These commands work in PowerShell and a POSIX shell. If PowerShell blocks the `npm.ps1` or `pnpm.ps1` shim, use `npm.cmd` or `pnpm.cmd` for the same commands.

Wait for **Test lab ready**, then open `http://127.0.0.1:4319/` on the same computer. The page must say **LOCAL TESTNET · NO REAL FUNDS**. Select Alice or Bob and click **Connect wallet**. The built in disposable wallet handles test confirmations; no extension, faucet, seed phrase, or real funds are needed.

Follow the [Alice and Bob walkthrough](docs/testnet.md) for exact steps and expected balances. Internet access is needed to read Ethereum state. Keep the terminal running; **Ctrl+C** stops the lab. Restarting creates fresh wallets and clears the lab book.

You can also download `neon_1.0.4_source.zip` and `SHA256SUMS` from the [v1.0.4 release](https://github.com/agammann/neon/releases/tag/v1.0.4), verify the ZIP with `Get-FileHash` in PowerShell or `sha256sum` in a POSIX shell, extract it, and run the same install and testnet commands inside `neon-1.0.4`. No wallet extension or private key is needed for this lab.

> **Native ETH market work in progress:** [Try the local Alice and Bob lab](native-market/README.md). This separate experimental lab uses only native test ETH for margin and payouts. It is not deployed or ready for real funds. The published site described below is the ETH/USDT spot application.

## Release status

The application is publicly deployed with mainnet trading enabled. The source release workflow runs offline and release-consumer checks on Windows and Linux. Contract-fork and read-only mainnet checks require explicit manual CI opt-in because they use a live Ethereum RPC. Earlier browser transactions used disposable wallets; mainnet contract identity, signing domain, and quote checks passed. **A real money mainnet transaction test was intentionally skipped by the project owner.** No independent security audit is claimed.

The local testnet copies actual Ethereum contract code and state. It is not Sepolia or an official issuance of test USDT. See [Validation](VALIDATION.md) for dated evidence and verification boundaries.

[V1 verification](docs/verification-v1.md) records the current local consumer scope; the source release includes setup, upgrade and recovery instructions.

When native WebMCP is enabled in the tested Chrome build, the page exposes `read_exchange`, `place_simulated_order` and, after selecting **Wallet trading**, `read_live_order_book`. The first two operate only on the Bob + Alice simulation. Reading the live book increments server rate-limit counts and may reconcile cached order statuses and receipt block numbers from Ethereum. Its annotations disclose these maintenance writes and untrusted external output. These tools grant no wallet signing or transaction authority. Ordinary page controls also work without WebMCP.

## Documentation

| Guide | Covers |
| --- | --- |
| [Trading](docs/trading.md) | Wallet connection, swaps, orders, cancellation, and permissions |
| [Local testnet](docs/testnet.md) | Alice and Bob example with expected results |
| [Development](docs/development.md) | Commands, source layout, persistence, configuration, and deployment |
| [Troubleshooting](docs/troubleshooting.md) | Installation, RPC, wallet, approval, and order issues |
| [Validation](VALIDATION.md) | Test coverage, evidence, and release decision |
| [Contributing](CONTRIBUTING.md) | Focused changes, checks, and bug reports |

## Custody and trust

Neon stores public signed orders and indexed receipts, not private keys. Disconnecting a wallet does not cancel orders or revoke approvals. Transactions require gas, and cancellation or revocation only takes effect when confirmed.

The 0x proxy has its own upgrade governance. Tether has issuer controls. Website, wallet, dependency, protocol, RPC, liquidity, and network risks remain. One confirmation is not finality. Fixed contract addresses and protocol references are listed in the [trading guide](docs/trading.md#contracts-and-references).

## Source and attribution

Neon is released under the [MIT license](LICENSE). You can use, modify and build on the source. Dependency licenses are preserved in [Third party notices](THIRD_PARTY_NOTICES.md).

The educational simulator was inspired by [Brian Nigito’s How to Build an Exchange](https://www.janestreet.com/tech-talks/building-an-exchange/). Neon has no affiliation with Jane Street and does not claim its architecture or performance.
