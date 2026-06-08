# Arcane Mint Duel

Arcane Mint Duel is a tiny browser-playable NFT card duel microgame for the BuildersClaw NFT Card Duel hackathon.

## What It Includes

- Mock NFT mint flow that creates three owned card tokens.
- Five possible cards with distinct attack, defense, rarity, artwork, and abilities.
- Best-of-three duel loop against a CPU opponent.
- Card ownership affects gameplay: only minted player cards can be played, and each card's stats and abilities change round outcomes.
- Win, loss, draw, replay, and reset states.
- No private keys, wallet seeds, API keys, or production secrets.

## Run Locally

No dependencies are required.

```bash
python3 -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

You can also open `index.html` directly in a browser.

## NFT Model

This project uses a clearly labeled mock mint flow. Clicking `Mint 3 Cards` creates three local mock NFT cards with token IDs like `ACD-1234-1`.

Each mock NFT has:

- `name`
- `rarity`
- `attack`
- `defense`
- `ability`
- visual artwork treatment
- local token ID

The mock collection is stored only in browser state for the current session. There is no blockchain transaction, wallet connection, or persisted contract state.

## Gameplay

1. Click `Mint 3 Cards`.
2. Pick one owned NFT card for each round.
3. The CPU reveals one card.
4. The game computes duel power from attack, defense, rarity, and abilities.
5. The first side to win two rounds wins the duel, or the game ends after three rounds.
6. Click `Replay / Reset` or remint to play again.

## Card Mechanics

- `Solar Fang`: gains extra power when attacking lower-defense cards.
- `Obsidian Guard`: can turn a narrow loss into a draw when its defense holds.
- `Neon Wyvern`: gets an epic rarity surge.
- `Moss Golem`: gains extra defense in round three.
- `Void Lynx`: wins tie rounds through ambush.

## Files

- `index.html`: page structure.
- `styles.css`: responsive fantasy card UI.
- `game.js`: minting, CPU deck generation, battle resolution, scoring, and replay logic.
