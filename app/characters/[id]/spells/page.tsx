"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCharacterStore } from "@/store/character-store";
import { useSessionStore } from "@/store/session-store";
import { useDerivedStatsStore } from "@/store/derived-stats-store";
import { PageHeader } from "@/components/page-header";
import { NavBar } from "@/components/nav-bar";
import { SpellSlotTracker } from "@/components/spells/spell-slot-tracker";
import { SpellList } from "@/components/spells/spell-list";
import { FeatureList } from "@/components/features/feature-list";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs } from "@/components/ui/tabs";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Spell, Feature } from "@/domain/models/character";
import { Sparkles, Zap, Plus, X } from "lucide-react";

type PageTab = "spells" | "features";
type AddMode = "spell" | "feature" | null;

const SPELL_SCHOOLS = [
  "Abjuration",
  "Conjuration",
  "Divination",
  "Enchantment",
  "Evocation",
  "Illusion",
  "Necromancy",
  "Transmutation",
];

function generateId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function SpellsPage() {
  const params = useParams();
  const characterId = params.id as string;

  const { characters, loadCharacters, setActiveCharacter, updateCharacter } =
    useCharacterStore();
  const { session, loadSession } = useSessionStore();
  const { stats, recompute } = useDerivedStatsStore();

  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<PageTab>("spells");
  const [addMode, setAddMode] = useState<AddMode>(null);

  // Add Spell form state
  const [newSpell, setNewSpell] = useState<Partial<Spell>>({
    level: 1,
    school: "Evocation",
    castingTime: "1 action",
    range: "60 ft.",
    components: "V, S",
    duration: "Instantaneous",
    concentration: false,
    ritual: false,
    prepared: false,
    favorite: false,
  });

  // Add Feature form state
  const [newFeature, setNewFeature] = useState<Partial<Feature>>({
    source: "",
    rechargeOn: undefined,
    favorite: false,
  });

  const character = characters.find((c) => c.id === characterId);

  useEffect(() => {
    if (characters.length === 0) {
      loadCharacters();
    }
  }, [characters.length, loadCharacters]);

  useEffect(() => {
    if (character) {
      setActiveCharacter(character.id);
      recompute(character);
    }
  }, [character, setActiveCharacter, recompute]);

  useEffect(() => {
    if (character && stats) {
      loadSession(character.id, stats.maxHp.value).then(() => setReady(true));
    }
  }, [character, stats, loadSession]);

  if (!character || !stats) {
    return (
      <>
        <PageHeader title="Spells" showBack />
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    );
  }

  const handleAddSpell = async () => {
    if (!newSpell.name?.trim()) return;
    const spell: Spell = {
      id: generateId(),
      name: newSpell.name.trim(),
      level: newSpell.level ?? 1,
      school: newSpell.school ?? "Evocation",
      castingTime: newSpell.castingTime ?? "1 action",
      range: newSpell.range ?? "60 ft.",
      components: newSpell.components ?? "V, S",
      duration: newSpell.duration ?? "Instantaneous",
      description: newSpell.description ?? "",
      concentration: newSpell.concentration ?? false,
      ritual: newSpell.ritual ?? false,
      prepared: newSpell.level === 0 ? false : (newSpell.prepared ?? false),
      favorite: newSpell.favorite ?? false,
      source: "Custom",
      isCustom: true,
    };
    await updateCharacter(characterId, {
      spells: [...character.spells, spell],
    });
    setAddMode(null);
    setNewSpell({
      level: 1,
      school: "Evocation",
      castingTime: "1 action",
      range: "60 ft.",
      components: "V, S",
      duration: "Instantaneous",
      concentration: false,
      ritual: false,
      prepared: false,
      favorite: false,
    });
  };

  const handleAddFeature = async () => {
    if (!newFeature.name?.trim()) return;
    const feature: Feature = {
      id: generateId(),
      name: newFeature.name.trim(),
      source: newFeature.source?.trim() ?? "Custom",
      description: newFeature.description ?? "",
      usesMax: newFeature.usesMax,
      rechargeOn: newFeature.rechargeOn,
      favorite: newFeature.favorite ?? false,
      isCustom: true,
    };
    await updateCharacter(characterId, {
      features: [...character.features, feature],
    });
    setAddMode(null);
    setNewFeature({ source: "", rechargeOn: undefined, favorite: false });
  };

  const spellSaveInfo =
    stats.spellSaveDc.value > 0
      ? `DC ${stats.spellSaveDc.value} · +${stats.spellAttackBonus.value} attack`
      : null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <PageHeader
        title="Spells & Features"
        subtitle={character.name}
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Page tabs */}
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          {(["spells", "features"] as PageTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-sm font-medium transition-colors capitalize",
                activeTab === tab
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground"
              )}
            >
              {tab === "spells" ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
              {tab}
            </button>
          ))}
        </div>

        {/* Spells tab */}
        {activeTab === "spells" && (
          <>
            {/* Spell save DC / attack bonus */}
            {spellSaveInfo && (
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span>{spellSaveInfo}</span>
              </div>
            )}

            {/* Spell slot tracker */}
            <Card className="p-3 space-y-1">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Spell Slots
              </h3>
              {ready && <SpellSlotTracker spellSlots={stats.spellSlots} />}
            </Card>

            {/* Spell list */}
            <div className="space-y-2">
              <SpellList
                spells={character.spells}
                spellSlots={stats.spellSlots}
                characterId={characterId}
              />
            </div>

            {/* Add spell button */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setAddMode("spell")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Spell
            </Button>
          </>
        )}

        {/* Features tab */}
        {activeTab === "features" && (
          <>
            <FeatureList features={character.features} characterId={characterId} />

            {/* Add feature button */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setAddMode("feature")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Feature
            </Button>
          </>
        )}
      </div>

      {/* Add Spell sheet */}
      {addMode === "spell" && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-sm bg-background rounded-t-2xl overflow-y-auto max-h-[90vh]">
            <div className="sticky top-0 bg-background border-b border-border/50 px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">Add Spell</h2>
              <button
                onClick={() => setAddMode(null)}
                className="p-1 rounded text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 pb-8">
              <div className="space-y-1">
                <Label htmlFor="spell-name">Name *</Label>
                <Input
                  id="spell-name"
                  placeholder="Spell name"
                  value={newSpell.name ?? ""}
                  onChange={(e) =>
                    setNewSpell((s) => ({ ...s, name: e.target.value }))
                  }
                />
              </div>

              {/* Level selector */}
              <div className="space-y-1">
                <Label>Level</Label>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: 10 }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setNewSpell((s) => ({ ...s, level: i }))}
                      className={cn(
                        "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                        newSpell.level === i
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {i === 0 ? "C" : i}
                    </button>
                  ))}
                </div>
              </div>

              {/* School selector */}
              <div className="space-y-1">
                <Label>School</Label>
                <div className="flex flex-wrap gap-1.5">
                  {SPELL_SCHOOLS.map((school) => (
                    <button
                      key={school}
                      onClick={() =>
                        setNewSpell((s) => ({ ...s, school }))
                      }
                      className={cn(
                        "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                        newSpell.school === school
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {school}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="spell-casting-time">Casting Time</Label>
                  <Input
                    id="spell-casting-time"
                    value={newSpell.castingTime ?? ""}
                    onChange={(e) =>
                      setNewSpell((s) => ({ ...s, castingTime: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="spell-range">Range</Label>
                  <Input
                    id="spell-range"
                    value={newSpell.range ?? ""}
                    onChange={(e) =>
                      setNewSpell((s) => ({ ...s, range: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="spell-components">Components</Label>
                  <Input
                    id="spell-components"
                    value={newSpell.components ?? ""}
                    onChange={(e) =>
                      setNewSpell((s) => ({
                        ...s,
                        components: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="spell-duration">Duration</Label>
                  <Input
                    id="spell-duration"
                    value={newSpell.duration ?? ""}
                    onChange={(e) =>
                      setNewSpell((s) => ({ ...s, duration: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex gap-2">
                {(
                  [
                    { key: "concentration", label: "Conc." },
                    { key: "ritual", label: "Ritual" },
                    { key: "prepared", label: "Prepared" },
                  ] as const
                ).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() =>
                      setNewSpell((s) => ({ ...s, [key]: !s[key] }))
                    }
                    className={cn(
                      "px-3 py-1.5 rounded text-xs font-medium transition-colors border",
                      newSpell[key]
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <Label htmlFor="spell-description">Description</Label>
                <textarea
                  id="spell-description"
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  placeholder="Spell description..."
                  value={newSpell.description ?? ""}
                  onChange={(e) =>
                    setNewSpell((s) => ({ ...s, description: e.target.value }))
                  }
                />
              </div>

              <Button
                className="w-full"
                onClick={handleAddSpell}
                disabled={!newSpell.name?.trim()}
              >
                Add Spell
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Feature sheet */}
      {addMode === "feature" && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-sm bg-background rounded-t-2xl overflow-y-auto max-h-[90vh]">
            <div className="sticky top-0 bg-background border-b border-border/50 px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">Add Feature</h2>
              <button
                onClick={() => setAddMode(null)}
                className="p-1 rounded text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 pb-8">
              <div className="space-y-1">
                <Label htmlFor="feature-name">Name *</Label>
                <Input
                  id="feature-name"
                  placeholder="Feature name"
                  value={newFeature.name ?? ""}
                  onChange={(e) =>
                    setNewFeature((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="feature-source">Source</Label>
                <Input
                  id="feature-source"
                  placeholder="e.g. Fighter 2, Feat, Background"
                  value={newFeature.source ?? ""}
                  onChange={(e) =>
                    setNewFeature((f) => ({ ...f, source: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="feature-uses">Max Uses (optional)</Label>
                <Input
                  id="feature-uses"
                  type="number"
                  min={1}
                  placeholder="Leave blank for unlimited"
                  value={newFeature.usesMax ?? ""}
                  onChange={(e) => {
                    const val = e.target.value
                      ? parseInt(e.target.value, 10)
                      : undefined;
                    setNewFeature((f) => ({ ...f, usesMax: val }));
                  }}
                />
              </div>

              {newFeature.usesMax !== undefined && (
                <div className="space-y-1">
                  <Label>Recharges On</Label>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { value: undefined, label: "Never" },
                        { value: "shortRest", label: "Short Rest" },
                        { value: "longRest", label: "Long Rest" },
                        { value: "dawn", label: "Dawn" },
                      ] as const
                    ).map(({ value, label }) => (
                      <button
                        key={label}
                        onClick={() =>
                          setNewFeature((f) => ({ ...f, rechargeOn: value }))
                        }
                        className={cn(
                          "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                          newFeature.rechargeOn === value
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="feature-description">Description</Label>
                <textarea
                  id="feature-description"
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  placeholder="Feature description..."
                  value={newFeature.description ?? ""}
                  onChange={(e) =>
                    setNewFeature((f) => ({
                      ...f,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <Button
                className="w-full"
                onClick={handleAddFeature}
                disabled={!newFeature.name?.trim()}
              >
                Add Feature
              </Button>
            </div>
          </div>
        </div>
      )}

      <NavBar characterId={characterId} />
    </div>
  );
}
