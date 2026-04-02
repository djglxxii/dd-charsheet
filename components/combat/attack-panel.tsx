"use client";

import { useState } from "react";
import { useDiceStore, type DiceRollResult } from "@/store/dice-store";
import type { Character, Equipment } from "@/domain/models/character";
import type { DerivedValue } from "@/domain/rules/derived-stats";
import { Ability } from "@/domain/constants/abilities";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Swords, Target } from "lucide-react";

interface AttackPanelProps {
  character: Character;
  proficiencyBonus: number;
  abilityModifiers: Record<Ability, DerivedValue>;
}

interface AttackInfo {
  weapon: Equipment;
  attackBonus: number;
  damageBonus: number;
  abilityUsed: string;
}

function getWeaponAttacks(
  character: Character,
  profBonus: number,
  mods: Record<Ability, DerivedValue>
): AttackInfo[] {
  const weapons = character.equipment.filter(
    (e) => e.equipped && e.category === "weapon"
  );

  return weapons.map((weapon) => {
    const isFinesse = weapon.properties?.includes("finesse");
    const isRanged = weapon.properties?.includes("ranged");

    let abilityUsed: Ability;
    if (isRanged) {
      abilityUsed = Ability.Dexterity;
    } else if (isFinesse) {
      // Use higher of STR/DEX
      abilityUsed =
        mods[Ability.Dexterity].value >= mods[Ability.Strength].value
          ? Ability.Dexterity
          : Ability.Strength;
    } else {
      abilityUsed = Ability.Strength;
    }

    const mod = mods[abilityUsed].value;
    const attackBonus = mod + profBonus;
    const damageBonus = mod;

    return {
      weapon,
      attackBonus,
      damageBonus,
      abilityUsed: abilityUsed === Ability.Strength ? "STR" : "DEX",
    };
  });
}

function parseDamageDice(damage: string): { count: number; sides: number } | null {
  const match = damage.match(/^(\d+)d(\d+)/);
  if (!match) return null;
  return { count: parseInt(match[1]), sides: parseInt(match[2]) };
}

export function AttackPanel({ character, proficiencyBonus, abilityModifiers }: AttackPanelProps) {
  const roll = useDiceStore((s) => s.roll);
  const [lastAttack, setLastAttack] = useState<{
    weapon: string;
    attackRoll: DiceRollResult;
    damageRoll?: DiceRollResult;
  } | null>(null);

  const attacks = getWeaponAttacks(character, proficiencyBonus, abilityModifiers);

  if (attacks.length === 0) {
    return (
      <div className="text-center py-4">
        <Swords className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
        <p className="text-sm text-muted-foreground">No weapons equipped</p>
        <p className="text-xs text-muted-foreground/70">Equip weapons in inventory to see attacks here</p>
      </div>
    );
  }

  const handleAttack = (attack: AttackInfo) => {
    const attackRoll = roll({
      sides: 20,
      modifier: attack.attackBonus,
      label: `${attack.weapon.name} Attack`,
    });
    setLastAttack({ weapon: attack.weapon.name, attackRoll });
  };

  const handleDamage = (attack: AttackInfo) => {
    const dice = attack.weapon.damage ? parseDamageDice(attack.weapon.damage) : null;
    const damageRoll = roll({
      sides: dice?.sides ?? 4,
      count: dice?.count ?? 1,
      modifier: attack.damageBonus,
      label: `${attack.weapon.name} Damage`,
    });
    setLastAttack((prev) => prev ? { ...prev, damageRoll } : null);
  };

  return (
    <div className="space-y-2">
      {/* Last result */}
      {lastAttack && (
        <div className="text-center py-2 rounded-lg bg-muted text-sm">
          <p className="font-medium">{lastAttack.weapon}</p>
          <p>
            Attack: <span className="font-bold tabular-nums">{lastAttack.attackRoll.total}</span>
            {lastAttack.attackRoll.natural === 20 && (
              <span className="text-emerald-500 ml-1 font-bold">CRIT!</span>
            )}
            {lastAttack.attackRoll.natural === 1 && (
              <span className="text-destructive ml-1 font-bold">MISS!</span>
            )}
          </p>
          {lastAttack.damageRoll && (
            <p>
              Damage: <span className="font-bold tabular-nums">{lastAttack.damageRoll.total}</span>
              {lastAttack.attackRoll.natural === 20 && " (double dice on crit)"}
            </p>
          )}
        </div>
      )}

      {/* Weapon list */}
      {attacks.map((attack) => (
        <Card key={attack.weapon.id} className="p-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{attack.weapon.name}</p>
            <p className="text-xs text-muted-foreground">
              {attack.weapon.damage || "—"}{" "}
              {attack.weapon.damageType && <span>{attack.weapon.damageType}</span>}
              {" · "}{attack.abilityUsed}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAttack(attack)}
          >
            <Target className="h-3.5 w-3.5 mr-1" />
            +{attack.attackBonus}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleDamage(attack)}
          >
            {attack.weapon.damage || "1d4"}
            {attack.damageBonus >= 0 ? `+${attack.damageBonus}` : attack.damageBonus}
          </Button>
        </Card>
      ))}
    </div>
  );
}
