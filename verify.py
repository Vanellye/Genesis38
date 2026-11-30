#!/usr/bin/env python3
"""Verify the Genesis 38 settings and registry (v1.1.0).

Checks only what the verified sources establish: the ChatGPT conversation
"Create New Pets" (2026-11-30), the Genesis38 repo read and publish, and the
Vercel / GitHub Pages 404 checks. The v1.1.0 additions (fifth world,
abilities, generations) are checked as labelled inventions from 2026-11-30,
not as conversation facts. It does not verify the conversation's own claims
(application "built" PASS; autonomous edition 14 rounds / 526 events PASS) —
those are recorded as claims, not facts.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
failures = []


def check(label, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + label + (f" — {detail}" if detail else ""))
    if not ok:
        failures.append(label)


def main():
    settings = json.loads((HERE / "pet-settings.json").read_text())
    registry = json.loads((HERE / "registry.json").read_text())

    check("settings: name is Genesis 38", settings.get("name") == "Genesis 38")
    check("settings: version 1.1.0", settings.get("version") == "1.1.0")
    check("settings: population is 38",
          settings["population"]["initial"] == 38)
    check("settings: evolution is adaptive personalities evolving wisdom",
          settings["evolution"]["system"] == "adaptive-personalities"
          and settings["evolution"]["mode"] == "evolving-wisdom")
    check("settings: living environment is interdimensional habitat",
          settings["environment"]["living"] == "interdimensional-habitat")
    worlds = settings["environment"]["worlds"]
    check("settings: five worlds (4 conversation + Invention Fields)",
          len(worlds) == 5
          and [w["name"] for w in worlds][:4]
          == ["Vœ Dimension", "Wisdom Gardens", "DIG Sanctuary", "CANIS Haven"]
          and worlds[4]["name"] == "The Invention Fields"
          and worlds[4].get("origin") == "invention-2026-11-30")
    check("settings: six tools", len(settings["tools"]) == 6)
    check("settings: law present",
          settings["law"].startswith("Evolution without erasure"))
    abilities = settings.get("abilities", {})
    check("settings: five abilities, unlock at Wisdom 25%",
          len(abilities) == 5
          and {g: a["name"] for g, a in abilities.items()}
          == {"Lightkeepers": "Kindle", "Architects": "Raise",
              "Archivists": "Bind", "Dreamers": "Drift", "Guardians": "Ward"}
          and all(a["unlock_wisdom"] == 25 for a in abilities.values()))
    gens = settings.get("generations", {})
    check("settings: generations G2-NNN, counted separately",
          gens.get("id_format") == "G2-NNN"
          and gens.get("counted_separately") is True
          and gens.get("start") == {"wisdom": 0, "identity_stability": 100})

    check("registry: version 1.1.0", registry.get("version") == "1.1.0")
    pets = registry["pets"]
    check("registry: 38 pets", len(pets) == 38,
          f"found {len(pets)}")
    ids = [p["id"] for p in pets]
    check("registry: ids 001-038, unique, in order",
          ids == [f"{n:03d}" for n in range(1, 39)])
    groups = {}
    for p in pets:
        groups[p["group"]] = groups.get(p["group"], 0) + 1
    check("registry: groups 8/8/8/7/7",
          groups == {"Lightkeepers": 8, "Architects": 8, "Archivists": 8,
                     "Dreamers": 7, "Guardians": 7}, str(groups))
    starters = [p for p in pets if p["starter"]]
    check("registry: exactly four starters",
          [p["name"] for p in starters] == ["Lûmi", "Pi", "Sîra", "Nôva"])
    lumi = next(p for p in pets if p["name"] == "Lûmi")
    check("registry: Lûmi attributes exactly as published",
          lumi["attributes"] == {"curiosity": 72, "empathy": 80,
                                 "wisdom": 10, "identity_stability": 100})
    check("registry: no attributes invented for the other 37 pets",
          all(p["attributes"] is None for p in pets if p["name"] != "Lûmi"))
    check("registry: every seed unassigned (none published)",
          all(p["seed"] is None for p in pets),
          "seed_status=" + registry.get("seed_status", "?"))
    check("registry: generations empty, counted separately",
          registry["generations"]["count"] == 0
          and registry["generations"]["descendants"] == [])

    if failures:
        print(f"\nVERIFY FAILED: {len(failures)} check(s)")
        return 1
    print("\nVERIFY PASSED: settings + registry match the verified sources")
    return 0


if __name__ == "__main__":
    sys.exit(main())
