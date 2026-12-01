"use client";

import { useEffect, useState } from "react";
import { Crosshair, Dices, Flag, RotateCcw, Trophy } from "lucide-react";
import ElevationChart from "@/components/ElevationChart";
import GameMap from "@/components/GameMap";
import HintPanel from "@/components/HintPanel";
import InterstitialAd from "@/components/InterstitialAd";
import LoadingOverlay from "@/components/LoadingOverlay";
import ResultSharePanel from "@/components/ResultSharePanel";
import { useGame } from "@/lib/game-context";
import { useI18n } from "@/lib/i18n";

export default function GameApp() {
  const game = useGame();
  const { t } = useI18n();
  const [topoOn, setTopoOn] = useState(false);

  // New round starts without topo (user enables from 2nd guess onward)
  useEffect(() => {
    setTopoOn(false);
  }, [game.question?.id]);

  const canGuess =
    game.phase === "playing" &&
    !!game.guessStart &&
    !!game.guessEnd &&
    !game.busy;

  const busyLabel =
    game.phase === "loading"
      ? t("generating")
      : game.busy
        ? t("judging")
        : t("loading");

  const solved = Boolean(game.lastGuess?.withinTolerance);
  const afterFirstGuess = game.guesses.length >= 1;
  const showResult =
    game.phase === "revealed" &&
    !!game.question &&
    game.finalScore != null;

  const mapControls =
    game.phase === "revealed" ? (
      <button
        type="button"
        title={t("nextGame")}
        onClick={game.requestNextGame}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-foreground shadow-md"
      >
        <Dices size={18} className="text-primary" />
        {t("nextGame")}
      </button>
    ) : (
      <>
        <button
          type="button"
          title={t("guess")}
          disabled={!canGuess}
          onClick={() => void game.submitGuess()}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow-md disabled:opacity-40"
        >
          <Crosshair size={20} />
        </button>
        <button
          type="button"
          title={t("clear")}
          disabled={game.busy}
          onClick={game.clearLine}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-foreground shadow-md disabled:opacity-40"
        >
          <RotateCcw size={18} />
        </button>
        <button
          type="button"
          title={t("giveUp")}
          disabled={game.busy}
          onClick={game.giveUp}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-error shadow-md disabled:opacity-40"
        >
          <Flag size={18} />
        </button>
      </>
    );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden md:overflow-visible">
      <LoadingOverlay
        visible={game.busy || game.phase === "loading"}
        label={busyLabel}
        progress={game.progress}
      />
      <InterstitialAd
        open={game.showInterstitial}
        onContinue={game.continueAfterAd}
      />

      {game.error && (
        <div className="mx-3 mb-2 shrink-0 rounded-[20px] bg-error-container px-4 py-2 text-sm text-error md:mx-6">
          {game.error}
        </div>
      )}

      <main className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-2 overflow-hidden px-3 pb-2 md:gap-4 md:overflow-visible md:px-6 md:pb-4 lg:grid-cols-2 lg:grid-rows-1">
        <section className="flex max-h-[48vh] min-h-0 flex-col gap-2 overflow-auto rounded-[24px] border border-outline-variant bg-surface p-3 md:max-h-[70vh] md:min-h-[380px] md:gap-3 md:rounded-[28px] md:p-4 lg:max-h-none">
          {game.question ? (
            <>
              <div className="flex h-[220px] shrink-0 flex-col rounded-[16px] bg-surface-container p-2 md:h-[240px] md:rounded-[20px] md:p-3">
                <div className="mb-1 flex items-center justify-end gap-3 px-1 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    {t("correct")}
                  </span>
                  {game.lastGuess && (
                    <span className="inline-flex items-center gap-1.5 text-secondary">
                      <span className="h-2 w-2 rounded-full bg-secondary" />
                      {t("yours")}
                    </span>
                  )}
                </div>
                <ElevationChart
                  correct={game.question.profile}
                  guess={game.lastGuess?.guessProfile ?? null}
                  className="min-h-0 flex-1"
                />
              </div>
              <HintPanel
                question={game.question}
                unlockedHints={game.unlockedHints}
                turn={game.turn}
                maxTurns={game.maxTurns}
                lastGuess={game.lastGuess}
              />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-on-surface-variant">
              …
            </div>
          )}
        </section>

        <section className="flex min-h-0 flex-col gap-2 md:min-h-[560px] md:gap-3 lg:min-h-0">
          <div className="min-h-0 flex-1 md:min-h-[480px] lg:min-h-0">
            <GameMap
              question={game.question}
              guessStart={game.guessStart}
              guessEnd={game.guessEnd}
              onPick={game.pickOnMap}
              revealed={game.phase === "revealed"}
              directionHint={game.directionHint}
              interactive={game.phase === "playing" && !game.busy}
              useTopoStyle={topoOn}
              onTopoStyleChange={setTopoOn}
              showTopoToggle={afterFirstGuess}
              topoToggleLabel={t("topoMap")}
              showLineDistance={afterFirstGuess}
              onRegisterCapture={game.registerMapCapture}
              mapControls={mapControls}
              labels={{
                clickStart: t("clickStart"),
                clickEnd: t("clickEnd"),
                reclick: t("reclick"),
              }}
            />
          </div>

          {showResult && game.question && game.finalScore != null && (
            <>
              {/* Mobile: score + share icons one row */}
              <div className="flex shrink-0 items-center gap-2 rounded-[20px] bg-primary-container px-3 py-2.5 md:hidden">
                <Trophy size={18} className="shrink-0 text-primary" />
                <span className="text-xl font-bold tabular-nums text-primary">
                  {game.finalScore}
                </span>
                <span className="text-xs text-on-surface-variant">/ 5000</span>
                {solved && <span className="text-sm">🎯</span>}
                <div className="ml-auto">
                  <ResultSharePanel
                    iconOnly
                    question={game.question}
                    guesses={game.guesses}
                    finalScore={game.finalScore}
                    solved={solved}
                    maxTurns={game.maxTurns}
                  />
                </div>
              </div>

              {/* PC: previous layout */}
              <div className="hidden md:block">
                <div className="rounded-[28px] bg-primary-container px-5 py-4">
                  <div className="flex items-center gap-2 text-primary">
                    <Trophy size={20} />
                    <span className="text-2xl font-bold tabular-nums">
                      {game.finalScore}
                    </span>
                    <span className="text-sm text-on-surface-variant">
                      / 5000
                    </span>
                    {solved && <span>🎯</span>}
                  </div>
                </div>
                <div className="mt-3">
                  <ResultSharePanel
                    question={game.question}
                    guesses={game.guesses}
                    finalScore={game.finalScore}
                    solved={solved}
                    maxTurns={game.maxTurns}
                  />
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
