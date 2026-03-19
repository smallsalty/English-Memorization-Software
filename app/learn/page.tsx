"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LearningProgress } from "@/components/learning-progress";
import { TopNav } from "@/components/top-nav";
import { WordReveal } from "@/components/word-reveal";
import { buildRound1Options, type ChoiceOption } from "@/lib/domain/learning/distractors";
import { buildRound2Prompt, formatPhonetic } from "@/lib/domain/learning/prompts";
import { pronunciationService } from "@/lib/services/pronunciation-service";
import { useNotebookStore } from "@/lib/stores/notebook-store";
import { useStudyStore } from "@/lib/stores/study-store";
import { LearningRound, StudyPhase } from "@/lib/types/learning";

export default function LearnPage() {
  const router = useRouter();
  const [revealed, setRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<ChoiceOption | undefined>(undefined);
  const [locked, setLocked] = useState(false);

  const {
    selectedBookId,
    sourceType,
    phase,
    currentGroup,
    wordPool,
    getCurrentLearningWord,
    submitLearningAnswer,
    hydrateFromStorage,
    loadBookWords,
  } = useStudyStore();

  const { addWord, hydrate: hydrateNotebook } = useNotebookStore();

  useEffect(() => {
    void hydrateFromStorage();
    hydrateNotebook();
  }, [hydrateFromStorage, hydrateNotebook]);

  useEffect(() => {
    if (phase === StudyPhase.Spelling) {
      router.replace("/spelling");
    } else if (phase === StudyPhase.Completed) {
      router.replace("/completed");
    }
  }, [phase, router]);

  useEffect(() => {
    if (selectedBookId && sourceType === "book" && wordPool.length === 0 && selectedBookId !== "notebook-review") {
      void loadBookWords(selectedBookId);
    }
  }, [selectedBookId, sourceType, wordPool.length, loadBookWords]);

  const currentWord = getCurrentLearningWord();
  const currentRound = currentWord && currentGroup ? currentGroup.progressMap[currentWord.id]?.round : undefined;

  const round1Options = useMemo(() => {
    if (!currentWord || currentRound !== LearningRound.Round1) return [];
    return buildRound1Options(currentWord, wordPool, 4);
  }, [currentRound, currentWord, wordPool]);

  useEffect(() => {
    setRevealed(false);
    setSelectedOption(undefined);
    setLocked(false);
  }, [currentWord?.id, currentRound]);

  if (!currentWord || !currentRound || !currentGroup) {
    return (
      <main className="app-shell">
        <TopNav />
        <section className="card">
          <p className="text-sm text-muted">暂无学习中的会话，请回首页选择词书并开始学习。</p>
        </section>
      </main>
    );
  }

  const phoneticText = formatPhonetic(currentWord);
  const round2Prompt = buildRound2Prompt(currentWord);

  const revealAndSubmit = (passed: boolean, option?: ChoiceOption) => {
    setLocked(true);
    setRevealed(true);
    if (option) setSelectedOption(option);
    pronunciationService.speak(currentWord.word);
    window.setTimeout(() => {
      submitLearningAnswer(passed);
      setLocked(false);
    }, 900);
  };

  return (
    <main className="app-shell">
      <TopNav />
      <LearningProgress group={currentGroup} />

      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
            第 {currentRound} 遍
          </span>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={() => pronunciationService.speak(currentWord.word)}>
              发音
            </button>
            <button type="button" className="btn-secondary" onClick={() => addWord(currentWord)}>
              加入生词本
            </button>
          </div>
        </div>

        {(currentRound === LearningRound.Round1 || currentRound === LearningRound.Round3) && (
          <div className="mb-4">
            <h2 className="text-3xl font-bold tracking-wide">{currentWord.word}</h2>
            {currentRound === LearningRound.Round1 ? (
              <p className="mt-2 text-sm text-muted">{phoneticText || "（无音标）"}</p>
            ) : null}
          </div>
        )}

        {currentRound === LearningRound.Round1 ? (
          <div className="grid gap-3">
            {round1Options.map((option) => {
              const isCorrect = option.correct;
              const isSelected = selectedOption?.wordId === option.wordId;
              return (
                <button
                  key={option.wordId}
                  type="button"
                  disabled={locked || revealed}
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition ${
                    revealed && isCorrect
                      ? "border-success bg-green-50 text-success"
                      : revealed && isSelected
                        ? "border-danger bg-red-50 text-danger"
                        : "border-slate-300 bg-white hover:bg-slate-50"
                  }`}
                  onClick={() => revealAndSubmit(isCorrect, option)}
                >
                  {option.text}
                </button>
              );
            })}
          </div>
        ) : null}

        {currentRound === LearningRound.Round2 ? (
          <div>
            <h2 className="text-2xl font-semibold">{currentWord.word}</h2>
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-800">
                {round2Prompt.type === "sentence"
                  ? "例句"
                  : round2Prompt.type === "phrase"
                    ? "词组"
                    : "弱提示（仅音标）"}
              </p>
              <p className="mt-2 text-base text-slate-900">{round2Prompt.en}</p>
              {round2Prompt.zh ? <p className="mt-1 text-sm text-muted">{round2Prompt.zh}</p> : null}
            </div>
            <div className="mt-4 flex gap-3">
              <button type="button" className="btn-primary" disabled={locked} onClick={() => revealAndSubmit(true)}>
                认识
              </button>
              <button type="button" className="btn-secondary" disabled={locked} onClick={() => revealAndSubmit(false)}>
                不认识
              </button>
            </div>
          </div>
        ) : null}

        {currentRound === LearningRound.Round3 ? (
          <div>
            <div className="flex gap-3">
              <button type="button" className="btn-primary" disabled={locked} onClick={() => revealAndSubmit(true)}>
                认识
              </button>
              <button type="button" className="btn-secondary" disabled={locked} onClick={() => revealAndSubmit(false)}>
                不认识
              </button>
            </div>
          </div>
        ) : null}

        {revealed ? <WordReveal word={currentWord} /> : null}
      </section>
    </main>
  );
}
