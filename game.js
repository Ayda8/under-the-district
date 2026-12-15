const EVIDENCE = {
  name: "A name: former committee treasurer Mara Venn handed out the district's repair payments.",
  ledger: "A ledger: repair payments for occupied storefronts were redirected into a fund marked Venn."
};
const SECRET = "Mara Venn diverted the district's repair fund. Shops were left damaged, making it easier to buy them cheaply.";
const initialState = () => ({
  day: 1,
  money: 20,
  trust: 45,
  evidence: new Set(),
  ended: false,
  dayNotes: [],
  shopkeeperCompensated: false,
  promisedShopkeeper: false,
  shopkeeperUpset: false,
  lastNote: "No choices made yet. The district is watching what you do, not what you say."
});

let s;

function clamp() {
  s.money = Math.max(0, s.money);
  s.trust = Math.max(0, Math.min(100, s.trust));
}

function getPlaceNotes() {
  const coffeeNote = s.day === 1
    ? "Locals are murmuring about hidden debts tied to the old storage room."
    : s.shopkeeperUpset
      ? "Word at the cafe is that Kazem is still waiting for you to make good."
      : s.shopkeeperCompensated
      ? "Word at the cafe is that you settled Kazem's loss without excuses."
      : s.promisedShopkeeper
        ? "People are asking if you'll actually keep your word about the broken window."
        : "Eyes are sharp; neighbors are watching how you spend and who you back.";

  const crossroadNote = s.day === 1
    ? "Uncle Kazem's shop window is cracked, and neighbors are waiting to see who steps up."
    : s.shopkeeperUpset
      ? "Kazem told the crowd: 'Empty promises don't carry weight in this district.'"
      : s.shopkeeperCompensated
      ? "The crossroads feels calmer today; Kazem nods back with real respect."
      : s.promisedShopkeeper
        ? "Kazem waits by the shop window to see if you keep your word."
        : "People stay guarded; nobody wants to show their hand too early.";

  const workshopNote = s.day === 1
    ? "The workshop door is half-ajar; something is tucked under the floorboards behind an old lock."
    : s.shopkeeperCompensated
      ? "Kazem handed over a rusted key: 'Maybe what's inside that room answers your questions.'"
      : "The back room stays shut; forcing it open without leverage carries a price.";

  return [
    {
      name: "The Cafe",
      role: "Where rumors, news, and shifting moods surface",
      note: coffeeNote
    },
    {
      name: "The Crossroads",
      role: "Where you see how people truly react to you",
      note: crossroadNote
    },
    {
      name: "The Workshop",
      role: "Where clues and the district's secret are found",
      note: workshopNote
    }
  ];
}

function getDayOptions() {
  if (s.day === 1) {
    return [
      {
        label: "1. Tend to the Crossroads: Pay Uncle Kazem for the broken window in cash",
        effect: "Cost: 15 coins | +18 trust and a witness tip",
        disabled: s.money < 15,
        run: () => {
          s.money -= 15;
          s.trust += 18;
          s.shopkeeperCompensated = true;
          s.evidence.add("name");
          s.lastNote = "You paid Kazem upfront. He gave you a name and promised you the workshop key.";
        }
      },
      {
        label: "2. Talk at the Crossroads: Promise Kazem you'll cover it tomorrow (spend nothing today)",
        effect: "+5 trust now | Pay 15 coins tomorrow or lose 12 trust",
        disabled: false,
        run: () => {
          s.trust += 5;
          s.promisedShopkeeper = true;
          s.lastNote = "You promised Kazem you'd make it right tomorrow, without paying today.";
        }
      },
      {
        label: "3. Wait and gather income: Listen at the cafe and hold onto your coins",
        effect: "+15 coins, −3 trust | Overhear a witness tip",
        disabled: false,
        run: () => {
          s.money += 15;
          s.trust -= 3;
          s.evidence.add("name");
          s.lastNote = "At the cafe you heard who handled the payments. Neighbors noticed you stayed on the sidelines.";
        }
      }
    ];
  }

  if (s.day === 2) {
    const canOpenWithKey = s.shopkeeperCompensated;
    return [
      {
        label: canOpenWithKey
          ? "1. Tend to the Workshop: Use the key you earned to enter quietly and take a clue"
          : "1. Tend to the Workshop: Force the lock open and search for a clue",
        effect: canOpenWithKey
          ? "Cost: 0 Coins | Immediate: +1 Secret Clue, +6 Trust"
          : "Cost: 0 Coins | Immediate: +1 Secret Clue, -10 Trust (noise & suspicion)",
        disabled: false,
        run: () => {
          s.evidence.add("ledger");
          if (canOpenWithKey) {
            s.trust += 6;
            s.lastNote = "Using Kazem's key, you entered the workshop quietly and found a ledger tucked under the floorboards.";
          } else {
            s.trust -= 10;
            s.lastNote = "You forced the workshop lock; you found the ledger, but the noise bred distrust.";
          }
        }
      },
      {
        label: s.promisedShopkeeper
          ? "2. Talk at the Crossroads: Keep yesterday's promise and pay Kazem 15 Coins"
          : "2. Talk at the Cafe: Sit with local elders and hear the district's real history",
        effect: s.promisedShopkeeper
          ? "Cost: 15 coins | +14 trust, keeps your promise"
          : s.evidence.has("name") ? "+8 trust | Confirm the witness tip" : "+8 trust | Learn a witness tip",
        disabled: s.promisedShopkeeper && s.money < 15,
        run: () => {
          if (s.promisedShopkeeper) {
            s.money -= 15;
            s.trust += 14;
            s.promisedShopkeeper = false;
            s.shopkeeperCompensated = true;
            s.lastNote = "You kept your word and paid 15 Coins; Kazem said trust isn't gone yet.";
          } else {
            s.trust += 8;
            s.evidence.add("name");
            s.lastNote = "The cafe regulars confirmed who handled the payments.";
          }
        }
      },
      {
        label: "3. Wait and gather income: Keep an eye on the district",
        effect: "+20 coins, −5 trust",
        disabled: false,
        run: () => {
          s.money += 20;
          s.trust -= 5;
          s.lastNote = "Your cash grew, though your presence in the district faded.";
        }
      }
    ].map((opt, i) => s.promisedShopkeeper && i !== 1
      ? { ...opt, effect: opt.effect + " | −12 additional trust for breaking your promise" }
      : opt);
  }

  const hasProof = s.evidence.size === 2;
  return [
    {
      label: "1. Publish the evidence at the crossroads",
      effect: hasProof ? "Expose the missing repair money | −18 trust" : "Requires both the witness tip and the ledger",
      disabled: !hasProof,
      run: () => {
        s.trust -= 18;
        s.lastNote = "You pinned the evidence to the noticeboard. The district now knows where the money went.";
      }
    },
    {
      label: "2. Share what you found privately with the shopkeepers",
      effect: s.evidence.size ? "+12 trust | Keep the findings out of public view" : "Requires at least one piece of evidence",
      disabled: !s.evidence.size,
      run: () => {
        s.trust += 12;
        s.lastNote = hasProof
          ? "You showed the shopkeepers the proof in private so they could decide what to do next."
          : "You shared the lead, but made no accusations without proof.";
      }
    },
    {
      label: "3. Accept the committee's offer to drop the inquiry",
      effect: "+25 coins, −15 trust",
      disabled: false,
      run: () => {
        s.money += 25;
        s.trust -= 15;
        s.lastNote = "You took the money. The neighbors heard you dropped the inquiry.";
      }
    },
    {
      label: "4. Refuse the money and leave the inquiry open",
      effect: "No change to coins or trust",
      disabled: false,
      run: () => { s.lastNote = "You made no deal and no accusation. The inquiry stays open."; }
    }
  ];
}

function showEnding() {
  document.getElementById("gameplayArea").style.display = "none";
  const endBox = document.getElementById("endingArea");
  endBox.style.display = "block";

  const knewSecret = s.evidence.size === 2;
  const trustedByDistrict = s.trust >= 55;
  const title = knewSecret
    ? (trustedByDistrict ? "Proof and Allies" : "Truth Without Allies")
    : (trustedByDistrict ? "Earned Trust, Open Questions" : "Closed Doors");
  const findings = knewSecret ? SECRET : "You never gathered enough evidence to establish what happened to the repair money.";
  const standing = trustedByDistrict ? "The neighbors still stand with you." : "The neighbors aren't ready to stand with you.";
  endBox.innerHTML = `
    <section class="ending-box" aria-labelledby="endingTitle">
      <h2 class="ending-title" id="endingTitle" tabindex="-1">${title}</h2>
      <p class="memory-box ending-outcome" id="endingOutcome"></p>
      <p class="panel-desc"><strong>What you uncovered:</strong> ${findings}</p>
      <p class="panel-desc">${standing} (Trust: ${s.trust})</p>
      <details class="evidence">
        <summary>Review your three days</summary>
        <ol id="endingRecap"></ol>
      </details>
      <button type="button" class="btn-restart">Replay and try different choices</button>
    </section>
  `;
  document.getElementById("endingOutcome").textContent = s.lastNote;
  const recap = document.getElementById("endingRecap");
  s.dayNotes.forEach(note => {
    const item = document.createElement("li");
    item.textContent = note;
    recap.appendChild(item);
  });
  endBox.querySelector("button").onclick = resetGame;
  document.getElementById("endingTitle").focus();
}

function chooseAction(idx) {
  if (s.ended) return;
  const chosen = getDayOptions()[idx];
  if (!chosen || chosen.disabled) return;
  chosen.run();
  if (s.day === 2 && s.promisedShopkeeper) {
    s.trust -= 12;
    s.promisedShopkeeper = false;
    s.shopkeeperUpset = true;
    s.lastNote += " You broke your promise to Kazem (−12 trust).";
  }
  clamp();
  s.dayNotes.push(s.lastNote);

  if (s.day < 3) {
    s.day += 1;
    render();
    document.getElementById("sceneTitle").focus();
  } else {
    s.ended = true;
    render();
    showEnding();
  }
}

function render() {
  document.getElementById("dayBadge").textContent = `Day ${s.day} of 3`;
  document.getElementById("moneyVal").textContent = s.money;
  document.getElementById("trustVal").textContent = s.trust;
  document.getElementById("clueVal").textContent = `${s.evidence.size} / ${Object.keys(EVIDENCE).length}`;
  const memoryLog = document.getElementById("memoryLog");
  memoryLog.hidden = s.ended;
  memoryLog.textContent = s.ended ? "" : s.lastNote;
  const evidenceList = document.getElementById("evidenceList");
  evidenceList.replaceChildren(...(s.evidence.size ? [...s.evidence].map(id => EVIDENCE[id]) : ["No evidence yet."]).map(line => {
    const item = document.createElement("li");
    item.textContent = line;
    return item;
  }));

  const placesBox = document.getElementById("placesBox");
  placesBox.innerHTML = "";
  getPlaceNotes().forEach(p => {
    const div = document.createElement("div");
    div.className = "place";
    div.innerHTML = `
      <div>
        <div class="place-name">${p.name}</div>
        <div class="place-role">${p.role}</div>
      </div>
      <div class="place-note">${p.note}</div>
    `;
    placesBox.appendChild(div);
  });

  const sceneTitle = document.getElementById("sceneTitle");
  const sceneDesc = document.getElementById("sceneDesc");
  const actionsBox = document.getElementById("actionsBox");

  if (s.day === 1) {
    sceneTitle.textContent = "Day 1 — The First Test";
    sceneDesc.textContent = "Morning breaks over the district. Uncle Kazem stands by a cracked window, while talk at the cafe points to a secret tied to the old workshop. Choose how you spend today:";
  } else if (s.day === 2) {
    sceneTitle.textContent = "Day 2 — Yesterday Still Lingers";
    sceneDesc.textContent = "People haven't forgotten what you did yesterday. Decide whether to dig deeper into the secret or answer for your past choices:";
  } else {
    sceneTitle.textContent = "Day 3 — Night of Reckoning";
    sceneDesc.textContent = "Everything comes to a head tonight. With the trust and clues you've gathered, how do you handle the secret?";
  }

  actionsBox.innerHTML = "";
  getDayOptions().forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "btn-opt";
    btn.disabled = opt.disabled;
    btn.innerHTML = `
      <div>${opt.label}</div>
      <span class="effect-tag">${opt.effect}</span>
    `;
    btn.onclick = () => chooseAction(i);
    actionsBox.appendChild(btn);
  });
}

function resetGame() {
  s = initialState();
  document.getElementById("gameplayArea").style.display = "block";
  const endBox = document.getElementById("endingArea");
  endBox.style.display = "none";
  endBox.replaceChildren();
  render();
  document.getElementById("sceneTitle").focus();
}

resetGame();
