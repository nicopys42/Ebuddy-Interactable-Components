
import React, { useState } from 'react';
import {
  Flower2,
  FlaskConical,
  Droplets,
  Beaker,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Info,
  Sparkles,
  Eye,
  Lightbulb,
} from 'lucide-react';

const substances = [
  {
    id: 'lemon',
    name: 'Lemon Juice',
    type: 'Acidic',
    description: 'Contains citric acid.',
    initialColor: '#facc15',
    result: 'Dark pink',
    color: '#db2777',
    explanation:
      'Lemon juice is acidic. When rose petal extract is added, the indicator changes to a darker pink or reddish shade.',
  },
  {
    id: 'vinegar',
    name: 'Vinegar',
    type: 'Acidic',
    description: 'Contains acetic acid.',
    initialColor: '#f1e8bd',
    result: 'Dark pink',
    color: '#db2777',
    explanation:
      'Vinegar is acidic. The rose indicator develops a pink or reddish colour.',
  },
  {
    id: 'water',
    name: 'Plain Water',
    type: 'Neutral',
    description: 'Neither acidic nor basic.',
    initialColor: '#bfdbfe',
    result: 'Little or no change',
    color: '#e879a8',
    explanation:
      'Plain water is approximately neutral. The indicator generally shows little or no noticeable colour change.',
  },
  {
    id: 'soap',
    name: 'Soap Solution',
    type: 'Basic',
    description: 'Contains basic substances.',
    initialColor: '#86efac',
    result: 'Greenish',
    color: '#16a34a',
    explanation:
      'Soap solution is basic. The rose indicator may turn greenish.',
  },
  {
    id: 'baking',
    name: 'Baking Soda Solution',
    type: 'Basic',
    description: 'Contains sodium bicarbonate.',
    initialColor: '#bfdbfe',
    result: 'Greenish',
    color: '#16a34a',
    explanation:
      'Baking soda solution is mildly basic. The rose indicator can show a greenish colour.',
  },
];

const stages = [
  'Prepare indicator',
  'Choose substance',
  'Observe result',
];

const preparationSteps = [
  {
    number: '01',
    title: 'Collect petals',
    text: 'Take a handful of fresh red rose petals.',
  },
  {
    number: '02',
    title: 'Crush the petals',
    text: 'Crush or tear the petals into small pieces.',
  },
  {
    number: '03',
    title: 'Add warm water',
    text: 'Soak the petals in warm water to release their colour.',
  },
  {
    number: '04',
    title: 'Filter the solution',
    text: 'Separate the coloured liquid from the petals.',
  },
];

function TestTube({ color, label, active = false }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative mt-3 flex h-36 w-24 items-end justify-center">
        {/* Test tube body */}
        <div className="absolute bottom-1 h-24 w-16 overflow-hidden rounded-b-2xl border-x-2 border-b-2 border-slate-300 bg-white/60 shadow-inner">
          {/* Liquid */}
          <div
            className="absolute bottom-0 w-full rounded-b-xl transition-all duration-700 ease-in-out"
            style={{
              height: active ? '78%' : '55%',
              backgroundColor: color,
              opacity: active ? 0.9 : 0.7,
            }}
          />

          {/* Glass reflection */}
          <div className="absolute left-2 top-2 h-14 w-1 rounded-full bg-white/70" />
        </div>

        {/* Test tube rim */}
        <div className="absolute bottom-24 h-3 w-12 rounded-sm border border-slate-300 bg-white shadow-sm" />

        {active && (
          <div className="absolute -right-4 top-3 rounded-full bg-emerald-100 p-1.5 text-emerald-700">
            <CheckCircle2 size={15} />
          </div>
        )}
      </div>

      <span className="mt-2 text-center text-sm font-semibold">
        {label}
      </span>
    </div>
  );
}

export default function RedroseIndicator() {
  const [stage, setStage] = useState(0);
  const [selectedSubstance, setSelectedSubstance] = useState(null);
  const [tested, setTested] = useState(false);
  const [observations, setObservations] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);

  const selected = substances.find(
    (item) => item.id === selectedSubstance
  );

  function prepareIndicator() {
    setStage(1);
  }

  function chooseSubstance(id) {
    setSelectedSubstance(id);
    setTested(false);
    setShowExplanation(false);
    setStage(1);
  }

  function addIndicator() {
    if (!selected || tested) return;

    setTested(true);
    setStage(2);

    setObservations((previous) => {
      if (previous.some((item) => item.id === selected.id)) {
        return previous;
      }

      return [
        ...previous,
        {
          id: selected.id,
          name: selected.name,
          type: selected.type,
          result: selected.result,
          color: selected.color,
        },
      ];
    });
  }

  function testAnotherSubstance() {
    setSelectedSubstance(null);
    setTested(false);
    setShowExplanation(false);
    setStage(1);
  }

  function resetExperiment() {
    setStage(0);
    setSelectedSubstance(null);
    setTested(false);
    setObservations([]);
    setShowExplanation(false);
  }

  return (
    <div className="flex min-h-full w-full flex-col overflow-y-auto bg-slate-50 text-slate-900">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-5 py-5 md:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Flower2 size={23} />
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Natural Indicators
              </div>

              <h1 className="text-xl font-bold tracking-tight">
                Red Rose Indicator
              </h1>

              <p className="mt-1 text-xs text-slate-500">
                Investigate acids and bases using rose petal extract.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetExperiment}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </header>

      {/* Progress */}
      <div className="border-b border-slate-200 bg-white px-5 py-4 md:px-8">
        <div className="mx-auto flex max-w-7xl items-center gap-2">
          {stages.map((item, index) => (
            <React.Fragment key={item}>
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    stage >= index
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {stage > index ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    index + 1
                  )}
                </div>

                <span
                  className={`hidden text-xs font-medium sm:block ${
                    stage >= index
                      ? 'text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {item}
                </span>
              </div>

              {index !== stages.length - 1 && (
                <div
                  className={`h-px flex-1 ${
                    stage > index
                      ? 'bg-rose-400'
                      : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main workspace */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-6 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_310px]">

        {/* Experiment area */}
        <main className="min-w-0 space-y-5">

          {/* Stage 1: Prepare indicator */}
          {stage === 0 && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5 md:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600">
                  <Sparkles size={14} />
                  Step 1 · Prepare the indicator
                </div>

                <h2 className="mt-3 text-xl font-bold">
                  Let's extract the colour from rose petals.
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                  Red rose petals contain natural pigments called
                  anthocyanins. We can extract these pigments and use
                  them to test different substances.
                </p>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-2 md:p-6">

                {/* Real rose photograph */}
                <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl bg-rose-50 p-5">
                  <img
                    src="/images/red-rose-petals.png"
                    alt="Fresh red rose petals"
                    className="h-48 w-full rounded-xl object-cover"
                  />

                  <div className="mt-3 text-sm font-semibold text-rose-900">
                    Fresh red rose petals
                  </div>

                  <div className="mt-1 text-center text-xs text-rose-700">
                    Natural source of anthocyanin pigments
                  </div>
                </div>

                {/* Preparation instructions */}
                <div className="flex flex-col justify-center">
                  <h3 className="text-sm font-bold">
                    How to prepare the extract
                  </h3>

                  <div className="mt-4 space-y-4">
                    {preparationSteps.map((item) => (
                      <div key={item.number} className="flex gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-rose-600">
                          {item.number}
                        </div>

                        <div>
                          <div className="text-sm font-semibold">
                            {item.title}
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Droplets size={16} className="text-rose-500" />
                  The coloured liquid is your natural indicator.
                </div>

                <button
                  type="button"
                  onClick={prepareIndicator}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
                >
                  Indicator prepared
                  <ArrowRight size={16} />
                </button>
              </div>
            </section>
          )}

          {/* Stage 2 and 3 */}
          {stage >= 1 && (
            <>
              {/* Choose substance */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600">
                  <FlaskConical size={14} />
                  Step 2 · Test a substance
                </div>

                <h2 className="mt-3 text-xl font-bold">
                  Which substance would you like to test?
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Select a sample. Then add the rose indicator and
                  observe what happens.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {substances.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => chooseSubstance(item.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        selectedSubstance === item.id
                          ? 'border-rose-400 bg-rose-50 ring-2 ring-rose-100'
                          : 'border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/40'
                      }`}
                    >
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: item.initialColor,
                          color: '#475569',
                        }}
                      >
                        <Beaker size={19} />
                      </div>

                      <div className="mt-3 text-sm font-semibold">
                        {item.name}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        {item.description}
                      </div>

                      {selectedSubstance === item.id && (
                        <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-rose-600">
                          <CheckCircle2 size={13} />
                          Selected
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </section>

              {/* Virtual experiment */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Droplets size={14} />
                      Virtual experiment
                    </div>

                    <h3 className="mt-2 text-lg font-bold">
                      Observe the colour change
                    </h3>
                  </div>

                  <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
                    Rose extract
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 items-center gap-5 rounded-xl bg-slate-50 p-5 sm:grid-cols-[1fr_auto_1fr]">

                  {/* Selected sample */}
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-slate-500">
                      SELECTED SAMPLE
                    </div>

                    <TestTube
                      color={selected?.initialColor || '#f1f5f9'}
                      label={selected?.name || 'Choose a sample'}
                    />
                  </div>

                  {/* Add indicator */}
                  <div className="flex flex-col items-center justify-center gap-3">
                    <ArrowRight
                      size={22}
                      className="rotate-90 text-slate-300 sm:rotate-0"
                    />

                    <button
                      type="button"
                      onClick={addIndicator}
                      disabled={!selected || tested}
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Droplets size={15} />
                      Add indicator
                    </button>

                    {tested && (
                      <span className="text-xs font-medium text-emerald-600">
                        Indicator added
                      </span>
                    )}
                  </div>

                  {/* Result sample */}
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-slate-500">
                      AFTER ADDING INDICATOR
                    </div>

                    <TestTube
                      color={
                        tested
                          ? selected.color
                          : selected?.initialColor || '#f1f5f9'
                      }
                      label={
                        tested
                          ? selected.result
                          : 'Waiting...'
                      }
                      active={tested}
                    />
                  </div>
                </div>

                {/* Result explanation */}
                {tested && selected && (
                  <div className="mt-5 rounded-xl border border-rose-100 bg-rose-50 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
                      <Eye size={16} />
                      What did you observe?
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-rose-900/80">
                      {selected.explanation}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-rose-700">
                        Result: {selected.type}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setShowExplanation((previous) => !previous)
                        }
                        className="text-xs font-semibold text-rose-700 underline underline-offset-4"
                      >
                        {showExplanation
                          ? 'Hide science'
                          : 'Why does this happen?'}
                      </button>
                    </div>

                    {showExplanation && (
                      <div className="mt-4 rounded-lg bg-white p-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                          <Lightbulb size={15} className="text-amber-500" />
                          Science behind the change
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          Rose petals contain anthocyanin pigments.
                          Their molecular structure responds to changes
                          in acidity, causing the indicator colour to
                          change. This helps us distinguish acidic and
                          basic solutions.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Test another sample */}
              {tested && (
                <div className="flex flex-wrap justify-between gap-3">
                  <button
                    type="button"
                    onClick={testAnotherSubstance}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Test another substance
                  </button>
                </div>
              )}
            </>
          )}

          {/* Observation table */}
          {stage >= 2 && observations.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600">
                <CheckCircle2 size={15} />
                Experiment observations
              </div>

              <h2 className="mt-2 text-lg font-bold">
                What have we discovered?
              </h2>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[440px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 pr-3">Substance</th>
                      <th className="py-3 pr-3">Colour observed</th>
                      <th className="py-3">Nature</th>
                    </tr>
                  </thead>

                  <tbody>
                    {observations.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-100"
                      >
                        <td className="py-3 pr-3 font-medium">
                          {item.name}
                        </td>

                        <td className="py-3 pr-3">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="h-4 w-4 rounded-full border border-slate-200"
                              style={{
                                backgroundColor: item.color,
                              }}
                            />
                            {item.result}
                          </span>
                        </td>

                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.type === 'Acidic'
                                ? 'bg-rose-50 text-rose-700'
                                : item.type === 'Basic'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 rounded-xl bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                  <Lightbulb size={16} />
                  Key learning
                </div>

                <p className="mt-2 text-sm leading-relaxed text-emerald-900/80">
                  Natural indicators help us identify whether a
                  substance is acidic or basic by observing a colour
                  change. Red rose extract can act as a natural
                  acid-base indicator.
                </p>
              </div>
            </section>
          )}
        </main>

        {/* Learning side panel */}
        <aside className="space-y-4">

          {/* Remember */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Info size={17} className="text-blue-600" />
              Remember
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                  <span className="h-3 w-3 rounded-full bg-rose-600" />
                  Acidic solution
                </div>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Rose extract generally becomes darker pink or reddish.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <span className="h-3 w-3 rounded-full bg-emerald-600" />
                  Basic solution
                </div>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Rose extract may turn greenish.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-full bg-slate-300" />
                  Neutral solution
                </div>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Usually little or no noticeable colour change.
                </p>
              </div>
            </div>
          </div>

          {/* Think about it */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <Lightbulb size={17} />
              Think about it
            </div>

            <p className="mt-3 text-sm leading-relaxed text-amber-900/80">
              Why do you think the same rose extract produces
              different colours in acidic and basic solutions?
            </p>

            <p className="mt-3 text-xs leading-relaxed text-amber-800">
              Hint: Think about how the pigment responds to the
              chemical nature of a solution.
            </p>
          </div>

          {/* Experiment progress */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your experiment
            </div>

            <div className="mt-3 flex items-end justify-between">
              <span className="text-3xl font-bold text-slate-900">
                {observations.length}
              </span>

              <span className="text-xs text-slate-500">
                / {substances.length} samples tested
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-500"
                style={{
                  width: `${
                    (observations.length / substances.length) * 100
                  }%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Test all the samples to complete your investigation.
            </p>
          </div>
        </aside>
      </div>

      {/* Scientific note */}
      <div className="mx-auto w-full max-w-7xl px-5 pb-6 md:px-8">
        <p className="text-xs leading-relaxed text-slate-400">
          Note: The displayed colours are illustrative. Actual colour
          changes can vary with the rose variety, extract concentration
          and pH of the tested solution.
        </p>
      </div>
    </div>
  );
}
