
import React, { useState } from 'react';
import {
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
  TestTube,
  ClipboardList,
} from 'lucide-react';

const substances = [
  {
    id: 'lemon',
    name: 'Lemon Juice',
    type: 'Acidic',
    description: 'Contains citric acid.',
    initialColor: '#fde68a',
    result: 'Yellow',
    resultColor: '#facc15',
    explanation:
      'Lemon juice is acidic. Turmeric indicator remains yellow in an acidic solution.',
  },
  {
    id: 'vinegar',
    name: 'Vinegar',
    type: 'Acidic',
    description: 'Contains acetic acid.',
    initialColor: '#fef3c7',
    result: 'Yellow',
    resultColor: '#facc15',
    explanation:
      'Vinegar is acidic. Turmeric does not show a reddish-brown colour change in an acidic solution.',
  },
  {
    id: 'water',
    name: 'Plain Water',
    type: 'Neutral',
    description: 'Neither acidic nor basic.',
    initialColor: '#bfdbfe',
    result: 'Yellow',
    resultColor: '#facc15',
    explanation:
      'Plain water is approximately neutral. Turmeric indicator remains yellow.',
  },
  {
    id: 'soap',
    name: 'Soap Solution',
    type: 'Basic',
    description: 'Contains basic substances.',
    initialColor: '#bbf7d0',
    result: 'Reddish-brown',
    resultColor: '#a43b16',
    explanation:
      'Soap solution is basic. Turmeric indicator changes from yellow to reddish-brown.',
  },
  {
    id: 'baking',
    name: 'Baking Soda Solution',
    type: 'Basic',
    description: 'Contains sodium bicarbonate.',
    initialColor: '#dbeafe',
    result: 'Reddish-brown',
    resultColor: '#a43b16',
    explanation:
      'Baking soda solution is mildly basic. Turmeric indicator can change to reddish-brown.',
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
    title: 'Collect turmeric',
    text: 'Take some turmeric powder from the kitchen.',
  },
  {
    number: '02',
    title: 'Make turmeric paste',
    text: 'Mix turmeric powder with a little water.',
  },
  {
    number: '03',
    title: 'Prepare indicator paper',
    text: 'Coat a strip of filter paper with turmeric paste.',
  },
  {
    number: '04',
    title: 'Dry the strip',
    text: 'Allow the turmeric-coated paper to dry.',
  },
];

function IndicatorStrip({ color, changed = false }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-40 w-28 items-center justify-center rounded-xl bg-slate-100">
        <div
          className="relative h-32 w-12 rounded-md border border-amber-900/20 shadow-sm transition-all duration-700"
          style={{
            backgroundColor: color,
          }}
        >
          <div className="absolute left-2 top-2 h-24 w-1 rounded-full bg-white/40" />
          {changed && (
            <div className="absolute -right-4 -top-2 rounded-full bg-emerald-100 p-1.5 text-emerald-700">
              <CheckCircle2 size={16} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TurmericIndicator() {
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
          color: selected.resultColor,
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
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <FlaskConical size={23} />
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                Natural Indicators
              </div>

              <h1 className="text-xl font-bold tracking-tight">
                Turmeric Indicator
              </h1>

              <p className="mt-1 text-xs text-slate-500">
                Discover how turmeric identifies basic substances.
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
                      ? 'bg-amber-600 text-white'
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
                      ? 'bg-amber-400'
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

        <main className="min-w-0 space-y-5">

          {/* Preparation */}
          {stage === 0 && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

              <div className="border-b border-slate-100 p-5 md:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700">
                  <Sparkles size={14} />
                  Step 1 · Prepare the indicator
                </div>

                <h2 className="mt-3 text-xl font-bold">
                  Let's prepare turmeric indicator paper.
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                  Turmeric contains a natural yellow pigment called
                  curcumin. It changes colour when it comes in contact
                  with a basic substance.
                </p>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-2 md:p-6">

                {/* Turmeric photograph */}
                <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl bg-amber-50 p-5">
                  <img
                    src="/images/turmeric-powder.png"
                    alt="Turmeric powder and fresh turmeric roots"
                    className="h-48 w-full rounded-xl object-cover"
                  />

                  <div className="mt-3 text-sm font-semibold text-amber-900">
                    Turmeric powder
                  </div>

                  <div className="mt-1 text-xs text-amber-700">
                    Natural source of curcumin
                  </div>
                </div>

                {/* Preparation steps */}
                <div className="flex flex-col justify-center">
                  <h3 className="text-sm font-bold">
                    How to prepare the indicator
                  </h3>

                  <div className="mt-4 space-y-4">
                    {preparationSteps.map((item) => (
                      <div key={item.number} className="flex gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-700">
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
                  <Droplets size={16} className="text-amber-600" />
                  Your yellow turmeric-coated paper is ready.
                </div>

                <button
                  type="button"
                  onClick={prepareIndicator}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
                >
                  Indicator prepared
                  <ArrowRight size={16} />
                </button>
              </div>
            </section>
          )}

          {/* Testing */}
          {stage >= 1 && (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700">
                  <FlaskConical size={14} />
                  Step 2 · Test a substance
                </div>

                <h2 className="mt-3 text-xl font-bold">
                  Which substance would you like to test?
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Choose a sample and touch the turmeric indicator
                  paper to the solution.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {substances.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => chooseSubstance(item.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        selectedSubstance === item.id
                          ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-100'
                          : 'border-slate-200 bg-white hover:border-amber-200 hover:bg-amber-50/40'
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
                        <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-amber-700">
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
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <TestTube size={14} />
                    Virtual experiment
                  </div>

                  <h3 className="mt-2 text-lg font-bold">
                    Test the turmeric paper
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Observe whether the yellow paper changes colour.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 items-center gap-5 rounded-xl bg-slate-50 p-5 sm:grid-cols-[1fr_auto_1fr]">

                  {/* Selected solution */}
                  <div className="flex flex-col items-center">
                    <div className="text-xs font-semibold text-slate-500">
                      SELECTED SOLUTION
                    </div>

                    <div className="mt-3 flex h-40 w-28 items-center justify-center rounded-xl bg-white">
                      <div className="relative flex h-32 w-16 items-end justify-center">
                        <div className="absolute bottom-1 h-24 w-16 overflow-hidden rounded-b-2xl border-x-2 border-b-2 border-slate-300 bg-white/70">
                          <div
                            className="absolute bottom-0 h-1/2 w-full rounded-b-xl"
                            style={{
                              backgroundColor:
                                selected?.initialColor || '#f1f5f9',
                            }}
                          />
                        </div>

                        <div className="absolute bottom-24 h-3 w-12 rounded-sm border border-slate-300 bg-white" />
                      </div>
                    </div>

                    <span className="mt-2 text-sm font-semibold">
                      {selected?.name || 'Choose a sample'}
                    </span>
                  </div>

                  {/* Action */}
                  <div className="flex flex-col items-center justify-center gap-3">
                    <ArrowRight
                      size={22}
                      className="rotate-90 text-slate-300 sm:rotate-0"
                    />

                    <button
                      type="button"
                      onClick={addIndicator}
                      disabled={!selected || tested}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Droplets size={15} />
                      Test paper
                    </button>

                    {tested && (
                      <span className="text-xs font-medium text-emerald-600">
                        Test completed
                      </span>
                    )}
                  </div>

                  {/* Indicator strip */}
                  <div className="flex flex-col items-center">
                    <div className="text-center text-xs font-semibold text-slate-500">
                      TURMERIC PAPER
                    </div>

                    <div className="mt-3 flex h-40 w-28 items-center justify-center rounded-xl bg-white">
                      <IndicatorStrip
                        color={
                          tested
                            ? selected.resultColor
                            : '#facc15'
                        }
                        changed={tested && selected.type === 'Basic'}
                      />
                    </div>

                    <span className="mt-2 text-sm font-semibold">
                      {tested ? selected.result : 'Yellow'}
                    </span>
                  </div>
                </div>

                {/* Result explanation */}
                {tested && selected && (
                  <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                      <Eye size={16} />
                      What did you observe?
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-amber-900/80">
                      {selected.explanation}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-amber-800">
                        Nature: {selected.type}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setShowExplanation((previous) => !previous)
                        }
                        className="text-xs font-semibold text-amber-800 underline underline-offset-4"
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
                          Turmeric contains curcumin, a natural yellow
                          pigment. In a basic solution, curcumin changes
                          to a reddish-brown colour. In acidic and
                          neutral solutions, it generally remains yellow.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {tested && (
                <button
                  type="button"
                  onClick={testAnotherSubstance}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Test another substance
                </button>
              )}
            </>
          )}

          {/* Observation table */}
          {stage >= 2 && observations.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600">
                <ClipboardList size={15} />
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
                      <tr key={item.id} className="border-b border-slate-100">
                        <td className="py-3 pr-3 font-medium">
                          {item.name}
                        </td>

                        <td className="py-3 pr-3">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="h-4 w-4 rounded-full border border-slate-200"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.result}
                          </span>
                        </td>

                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.type === 'Basic'
                                ? 'bg-emerald-50 text-emerald-700'
                                : item.type === 'Acidic'
                                  ? 'bg-rose-50 text-rose-700'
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
                  Turmeric is a natural indicator that helps identify
                  basic substances. It turns reddish-brown in basic
                  solutions but remains yellow in acidic and neutral
                  solutions.
                </p>
              </div>
            </section>
          )}
        </main>

        {/* Learning side panel */}
        <aside className="space-y-4">

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Info size={17} className="text-blue-600" />
              Remember
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                  <span className="h-3 w-3 rounded-full bg-rose-500" />
                  Acidic solution
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Turmeric remains yellow.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-full bg-slate-300" />
                  Neutral solution
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Turmeric remains yellow.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <span className="h-3 w-3 rounded-full bg-emerald-600" />
                  Basic solution
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Turmeric turns reddish-brown.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <Lightbulb size={17} />
              Think about it
            </div>

            <p className="mt-3 text-sm leading-relaxed text-amber-900/80">
              If turmeric remains yellow after testing a solution,
              can you conclude that the solution is acidic?
            </p>

            <p className="mt-3 text-xs leading-relaxed text-amber-800">
              Hint: Remember what happens to turmeric in neutral water.
            </p>
          </div>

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
                className="h-full rounded-full bg-amber-500 transition-all duration-500"
                style={{
                  width: `${
                    (observations.length / substances.length) * 100
                  }%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Test all samples to complete your investigation.
            </p>
          </div>
        </aside>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 pb-6 md:px-8">
        <p className="text-xs leading-relaxed text-slate-400">
          Note: The displayed colours are illustrative. Actual colour
          changes may vary with turmeric concentration and the pH of
          the tested solution.
        </p>
      </div>
    </div>
  );
}

