"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Plus, Shield, ChevronRight } from "lucide-react";
import { useCharacterStore } from "@/store/character-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";

export default function CharacterListPage() {
  const { characters, loading, loadCharacters } = useCharacterStore();

  useEffect(() => {
    loadCharacters();
  }, [loadCharacters]);

  return (
    <>
      <PageHeader title="DragonLance Sheet" />
      <div className="px-4 py-4 space-y-4">
        <Link href="/characters/new">
          <Button className="w-full h-12 text-base gap-2">
            <Plus className="h-5 w-5" />
            Create New Character
          </Button>
        </Link>

        {loading && (
          <p className="text-center text-muted-foreground py-8">Loading...</p>
        )}

        {!loading && characters.length === 0 && (
          <div className="text-center py-12 space-y-2">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground/50" />
            <p className="text-muted-foreground">No characters yet</p>
            <p className="text-sm text-muted-foreground/70">
              Create your first character to get started
            </p>
          </div>
        )}

        <div className="space-y-2">
          {characters.map((character) => {
            const classStr = character.classes
              .map((c) => `${c.name} ${c.level}`)
              .join(" / ");
            const totalLevel = character.classes.reduce(
              (sum, c) => sum + c.level,
              0
            );

            return (
              <Link key={character.id} href={`/characters/${character.id}`}>
                <Card className="p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors active:scale-[0.98]">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{character.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      Level {totalLevel} {classStr}
                    </p>
                    <p className="text-xs text-muted-foreground/70 truncate">
                      {character.species} &middot; {character.background}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
