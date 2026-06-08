const cards = [
  {
    name: "Solar Fang",
    rarity: "Rare",
    attack: 7,
    defense: 3,
    ability: "First strike: gains +2 power when attacking lower-defense cards.",
    art: "radial-gradient(circle at 35% 25%, #fff6a6, transparent 20%), linear-gradient(135deg, #ff9f1c, #ff4d6d 55%, #3a0ca3)",
  },
  {
    name: "Obsidian Guard",
    rarity: "Common",
    attack: 4,
    defense: 8,
    ability: "Bulwark: turns 1 losing point into a draw if defense is higher.",
    art: "radial-gradient(circle at 65% 35%, #b8f2e6, transparent 18%), linear-gradient(145deg, #10002b, #3c096c 55%, #5a189a)",
  },
  {
    name: "Neon Wyvern",
    rarity: "Epic",
    attack: 6,
    defense: 5,
    ability: "Rarity surge: epic status adds +2 to total duel power.",
    art: "radial-gradient(circle at 20% 20%, #72efdd, transparent 22%), linear-gradient(145deg, #00b4d8, #7209b7 52%, #f72585)",
  },
  {
    name: "Moss Golem",
    rarity: "Uncommon",
    attack: 5,
    defense: 7,
    ability: "Regrowth: gains +1 defense in round three.",
    art: "radial-gradient(circle at 70% 20%, #d9ed92, transparent 18%), linear-gradient(145deg, #386641, #6a994e 50%, #1b4332)",
  },
  {
    name: "Void Lynx",
    rarity: "Rare",
    attack: 8,
    defense: 2,
    ability: "Ambush: wins ties by slipping past blockers.",
    art: "radial-gradient(circle at 45% 35%, #f15bb5, transparent 16%), linear-gradient(145deg, #03045e, #240046 55%, #10002b)",
  },
];

const state = {
  minted: [],
  used: new Set(),
  cpuDeck: [],
  round: 1,
  playerScore: 0,
  cpuScore: 0,
  gameOver: false,
};

const $ = (id) => document.getElementById(id);
const template = $("cardTemplate");

function tokenId(index) {
  return `ACD-${String(Date.now()).slice(-4)}-${index + 1}`;
}

function drawCards(count) {
  return [...cards].sort(() => Math.random() - 0.5).slice(0, count);
}

function rarityBonus(card) {
  if (card.rarity === "Epic") return 2;
  if (card.rarity === "Rare") return 1;
  return 0;
}

function scoreCard(card, opponent, round) {
  let power = card.attack + card.defense + rarityBonus(card);
  if (card.name === "Solar Fang" && card.attack > opponent.defense) power += 2;
  if (card.name === "Neon Wyvern") power += 2;
  if (card.name === "Moss Golem" && round === 3) power += 1;
  return power;
}

function createCardNode(card, index, interactive) {
  const node = template.content.firstElementChild.cloneNode(true);
  node.style.setProperty("--art", card.art);
  node.querySelector(".token").textContent = card.token || "CPU NFT";
  node.querySelector(".art").setAttribute("aria-hidden", "true");
  node.querySelector(".name").textContent = card.name;
  node.querySelector(".rarity").textContent = card.rarity;
  node.querySelector(".stats").textContent = `ATK ${card.attack} / DEF ${card.defense}`;
  node.querySelector(".ability").textContent = card.ability;
  if (interactive) {
    node.disabled = state.used.has(index) || state.gameOver;
    node.addEventListener("click", () => playRound(index));
  } else {
    node.disabled = true;
  }
  return node;
}

function render() {
  $("playerScore").textContent = state.playerScore;
  $("cpuScore").textContent = state.cpuScore;
  $("roundNumber").textContent = Math.min(state.round, 3);

  const playerCards = $("playerCards");
  playerCards.innerHTML = "";
  if (state.minted.length === 0) {
    playerCards.innerHTML = '<div class="cpu-slot empty">No NFTs owned yet</div>';
  } else {
    state.minted.forEach((card, index) => playerCards.appendChild(createCardNode(card, index, true)));
  }
}

function setStatus(message, className = "") {
  const status = $("statusText");
  status.className = className;
  status.textContent = message;
}

function addLog(message) {
  const item = document.createElement("li");
  item.innerHTML = message;
  $("battleLog").prepend(item);
}

function mint() {
  state.minted = drawCards(3).map((card, index) => ({ ...card, token: tokenId(index) }));
  state.cpuDeck = drawCards(3);
  state.used.clear();
  state.round = 1;
  state.playerScore = 0;
  state.cpuScore = 0;
  state.gameOver = false;
  $("cpuCard").className = "cpu-slot empty";
  $("cpuCard").textContent = "CPU is hiding its next NFT.";
  $("battleLog").innerHTML = "";
  $("mintButton").textContent = "Remint Collection";
  setStatus("Cards minted. Pick one NFT to fight round 1.");
  render();
}

function playRound(playerIndex) {
  if (state.gameOver || state.used.has(playerIndex)) return;

  const playerCard = state.minted[playerIndex];
  const cpuCard = state.cpuDeck[state.round - 1];
  const playerPower = scoreCard(playerCard, cpuCard, state.round);
  const cpuPower = scoreCard(cpuCard, playerCard, state.round);
  const tieBreakPlayer = playerCard.name === "Void Lynx";
  const tieBreakCpu = cpuCard.name === "Void Lynx";
  let result = "draw";

  if (playerPower > cpuPower || (playerPower === cpuPower && tieBreakPlayer && !tieBreakCpu)) result = "win";
  if (cpuPower > playerPower || (playerPower === cpuPower && tieBreakCpu && !tieBreakPlayer)) result = "loss";
  if (result === "loss" && playerCard.name === "Obsidian Guard" && playerCard.defense > cpuCard.attack && cpuPower - playerPower <= 1) result = "draw";

  if (result === "win") state.playerScore += 1;
  if (result === "loss") state.cpuScore += 1;
  state.used.add(playerIndex);

  const cpuSlot = $("cpuCard");
  cpuSlot.className = "cpu-slot";
  cpuSlot.innerHTML = "";
  cpuSlot.appendChild(createCardNode(cpuCard, 0, false));

  addLog(`<strong>Round ${state.round}:</strong> ${playerCard.name} (${playerPower}) vs ${cpuCard.name} (${cpuPower}) — <span class="${result}">${result.toUpperCase()}</span>.`);

  if (state.round === 3 || state.playerScore === 2 || state.cpuScore === 2) {
    state.gameOver = true;
    const final = state.playerScore > state.cpuScore ? "You win the duel." : state.cpuScore > state.playerScore ? "CPU wins the duel." : "The duel ends in a draw.";
    setStatus(`${final} Replay to mint a fresh collection.`, state.playerScore > state.cpuScore ? "win" : state.cpuScore > state.playerScore ? "loss" : "draw");
  } else {
    state.round += 1;
    setStatus(`Round ${state.round}: choose another owned NFT.`);
  }
  render();
}

function reset() {
  state.minted = [];
  state.cpuDeck = [];
  state.used.clear();
  state.round = 1;
  state.playerScore = 0;
  state.cpuScore = 0;
  state.gameOver = false;
  $("cpuCard").className = "cpu-slot empty";
  $("cpuCard").textContent = "Waiting for your move";
  $("battleLog").innerHTML = "";
  $("mintButton").textContent = "Mint 3 Cards";
  setStatus("Mint your cards to enter the arena.");
  render();
}

$("mintButton").addEventListener("click", mint);
$("resetButton").addEventListener("click", reset);
render();
