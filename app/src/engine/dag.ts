export type DomainId = 'probability' | 'calculus' | 'algorithms';
export type SandboxId = 'base-rate' | 'calculus' | 'big-o';

export interface ConceptNode {
  id: string;
  domain: DomainId;
  domainLabel: string;
  title: string;
  shortTitle: string;
  parents: string[];
  layer: number; // 0 (root) .. 3 (capstone)
  sandboxId: SandboxId;
  description: string;
}

export interface Misconception {
  id: string;
  nodeId: string;
  rootPrereqId: string;
  name: string;
  surfaceTrap: string;
  diagnosisText: string;
  sandboxId: SandboxId;
}

export interface ProbeOption {
  id: string;
  text: string;
  isCorrect: boolean;
  misconceptionId?: string;
  explanation: string;
}

export interface DiagnosticProbe {
  id: string;
  targetNodeId: string;
  kind: 'surface' | 'diagnostic';
  title: string;
  prompt: string;
  options: ProbeOption[];
  isTransfer?: boolean;
}

export const DOMAIN_META: Record<DomainId, { label: string; color: string; sandboxId: SandboxId; sandboxName: string }> = {
  probability: {
    label: 'Probability & Base Rates',
    color: '#2563EB',
    sandboxId: 'base-rate',
    sandboxName: '1,000-Dot Base-Rate Grid',
  },
  calculus: {
    label: 'Calculus & Change',
    color: '#0D9488',
    sandboxId: 'calculus',
    sandboxName: 'Curve vs. Derivative Lab',
  },
  algorithms: {
    label: 'Algorithms & Growth',
    color: '#7C3AED',
    sandboxId: 'big-o',
    sandboxName: 'Big-O Crossover Plotter',
  },
};

export const DAG_NODES: ConceptNode[] = [
  // Probability & Base Rates
  {
    id: 'P1',
    domain: 'probability',
    domainLabel: 'Probability & Base Rates',
    title: 'Proportional & False-Positive Counts',
    shortTitle: 'Proportions',
    parents: [],
    layer: 0,
    sandboxId: 'base-rate',
    description: 'Translating percentages into natural frequency counts out of a fixed cohort.',
  },
  {
    id: 'P2',
    domain: 'probability',
    domainLabel: 'Probability & Base Rates',
    title: 'Conditioning Direction P(A|B) vs P(B|A)',
    shortTitle: 'P(A|B) vs P(B|A)',
    parents: ['P1'],
    layer: 1,
    sandboxId: 'base-rate',
    description: 'Distinguishing test sensitivity P(+|D) from posterior disease probability P(D|+).',
  },
  {
    id: 'P3',
    domain: 'probability',
    domainLabel: 'Probability & Base Rates',
    title: 'Base-Rate Prevalence Weighting',
    shortTitle: 'Base Rates',
    parents: ['P2'],
    layer: 2,
    sandboxId: 'base-rate',
    description: 'Weighing rare-event prior prevalence against false positives in large healthy populations.',
  },
  {
    id: 'P4',
    domain: 'probability',
    domainLabel: 'Probability & Base Rates',
    title: 'Sequential Bayesian Belief Updating',
    shortTitle: 'Bayes Update',
    parents: ['P3'],
    layer: 3,
    sandboxId: 'base-rate',
    description: 'Updating posterior odds across independent diagnostic signals without double-counting priors.',
  },

  // Calculus & Change
  {
    id: 'C1',
    domain: 'calculus',
    domainLabel: 'Calculus & Change',
    title: 'Secant & Average Rate of Change',
    shortTitle: 'Secant Rate',
    parents: [],
    layer: 0,
    sandboxId: 'calculus',
    description: 'Separating height y = f(x) from rise-over-run Δy/Δx over an interval.',
  },
  {
    id: 'C2',
    domain: 'calculus',
    domainLabel: 'Calculus & Change',
    title: 'Instantaneous Tangent Slope f\'(x)',
    shortTitle: 'Tangent Slope',
    parents: ['C1'],
    layer: 1,
    sandboxId: 'calculus',
    description: 'Reading f\'(x) as local tangent steepness even when f(x) itself is negative or zero.',
  },
  {
    id: 'C3',
    domain: 'calculus',
    domainLabel: 'Calculus & Change',
    title: 'Slope Sign vs. Curvature & Extrema',
    shortTitle: 'Sign & Extrema',
    parents: ['C2'],
    layer: 2,
    sandboxId: 'calculus',
    description: 'Inferring increasing/decreasing intervals and turning points from f\'(x) sign changes.',
  },
  {
    id: 'C4',
    domain: 'calculus',
    domainLabel: 'Calculus & Change',
    title: 'Signed Accumulation from Rate Graphs',
    shortTitle: 'Accumulation',
    parents: ['C3'],
    layer: 3,
    sandboxId: 'calculus',
    description: 'Reconstructing net height change Δf from signed area under f\'(t).',
  },

  // Algorithms & Growth
  {
    id: 'A1',
    domain: 'algorithms',
    domainLabel: 'Algorithms & Growth',
    title: 'Operation Counting Across Nested Loops',
    shortTitle: 'Op Counting',
    parents: [],
    layer: 0,
    sandboxId: 'big-o',
    description: 'Counting dependent inner-loop work rather than visually counting `for` keywords.',
  },
  {
    id: 'A2',
    domain: 'algorithms',
    domainLabel: 'Algorithms & Growth',
    title: 'Asymptotic Order & Constant Invariance',
    shortTitle: 'Asymptotic Big-O',
    parents: ['A1'],
    layer: 1,
    sandboxId: 'big-o',
    description: 'Distinguishing scaling exponent/log behavior from constant-factor multipliers.',
  },
  {
    id: 'A3',
    domain: 'algorithms',
    domainLabel: 'Algorithms & Growth',
    title: 'Divide-and-Conquer Log-Factor Scaling',
    shortTitle: 'n log n Scaling',
    parents: ['A2'],
    layer: 2,
    sandboxId: 'big-o',
    description: 'Understanding why doubling n barely adds a single halving level in O(n log n).',
  },
  {
    id: 'A4',
    domain: 'algorithms',
    domainLabel: 'Algorithms & Growth',
    title: 'Crossover Thresholds & Hidden Constants',
    shortTitle: 'Crossover Point',
    parents: ['A3'],
    layer: 3,
    sandboxId: 'big-o',
    description: 'Predicting when O(n log n) overtakes a low-constant O(n^2) algorithm at finite n.',
  },
];

export const MISCONCEPTIONS: Misconception[] = [
  {
    id: 'M01',
    nodeId: 'P1',
    rootPrereqId: 'P1',
    name: 'Percent-Without-Cohort Confusion',
    surfaceTrap: 'Computes `0.05 * 0.99` mechanically on worksheets without asking "5% of which group?"',
    diagnosisText: 'Confusion between relative percentages of different subgroups (infected vs. healthy cohorts).',
    sandboxId: 'base-rate',
  },
  {
    id: 'M02',
    nodeId: 'P2',
    rootPrereqId: 'P2',
    name: 'Prosecutor Fallacy (P(D|+) = P(+|D))',
    surfaceTrap: 'Scores 100% plugging numbers into Bayes formula when given labeled P(A|B), yet equates test accuracy with posterior probability in word scenarios.',
    diagnosisText: 'Treats P(+ | Disease) = 99% as P(Disease | +) = 99%, flipping conditioning direction.',
    sandboxId: 'base-rate',
  },
  {
    id: 'M03',
    nodeId: 'P3',
    rootPrereqId: 'P1',
    name: 'Base-Rate Neglect',
    surfaceTrap: 'Passes standard Bayes plug-and-chug quizzes when prior is highlighted, but ignores a 1% prior whenever test accuracy looks >95%.',
    diagnosisText: 'Ignores that a 5% false-positive rate on 990 healthy people creates far more false alarms than 10 true cases.',
    sandboxId: 'base-rate',
  },
  {
    id: 'M04',
    nodeId: 'P3',
    rootPrereqId: 'P2',
    name: 'Specificity-False-Positive Inversion',
    surfaceTrap: 'Memorizes "specificity" definition, then treats 95% specificity as 95% true-positive yield.',
    diagnosisText: 'Mixes up P(- | healthy) with P(+ | healthy) and P(healthy | -).',
    sandboxId: 'base-rate',
  },
  {
    id: 'M05',
    nodeId: 'P4',
    rootPrereqId: 'P3',
    name: 'Linear Probability Addition Under Multiple Tests',
    surfaceTrap: 'Averages or adds two test confidences instead of multiplying likelihood ratios on posterior odds.',
    diagnosisText: 'Fails to chain base-rate updated posterior as the new prior for a second independent test.',
    sandboxId: 'base-rate',
  },
  {
    id: 'M06',
    nodeId: 'P4',
    rootPrereqId: 'P3',
    name: 'Prior Double-Counting',
    surfaceTrap: 'Re-multiplies the original 1% prior on every test update, underestimating sequential evidence.',
    diagnosisText: 'Applies the initial population base rate twice instead of updating the current posterior.',
    sandboxId: 'base-rate',
  },
  {
    id: 'M07',
    nodeId: 'C1',
    rootPrereqId: 'C1',
    name: 'Height-vs-Change Conflation',
    surfaceTrap: 'Computes (f(b)-f(a))/(b-a) when asked for "average rate", yet picks the highest y-value when shown a graph.',
    diagnosisText: 'Reads vertical height f(x) instead of vertical change Δf per unit Δx.',
    sandboxId: 'calculus',
  },
  {
    id: 'M08',
    nodeId: 'C2',
    rootPrereqId: 'C1',
    name: 'Negative-Value Means Negative-Slope Bias',
    surfaceTrap: 'Differentiates polynomials flawlessly, yet claims f\'(x) < 0 whenever the curve lies below the x-axis.',
    diagnosisText: 'Confuses the sign of f(x) (below axis) with the sign of tangent slope f\'(x) (rising/falling).',
    sandboxId: 'calculus',
  },
  {
    id: 'M09',
    nodeId: 'C2',
    rootPrereqId: 'C2',
    name: 'Zero-Value Means Zero-Slope Trap',
    surfaceTrap: 'Identifies f\'(x)=0 at peaks via power rule, but assumes f(x)=0 at an x-intercept implies f\'(x)=0.',
    diagnosisText: 'Confuses x-intercepts (f(x)=0) with stationary points (f\'(x)=0).',
    sandboxId: 'calculus',
  },
  {
    id: 'M10',
    nodeId: 'C3',
    rootPrereqId: 'C2',
    name: 'Derivative Graph as Value Graph Trap',
    surfaceTrap: 'Finds critical points symbolically when given f(x), yet reads peaks of a plotted f\'(x) graph as peaks of f(x).',
    diagnosisText: 'Treats a plot of f\'(x) as if it were f(x): reads f\' descending (while still positive!) as f decreasing.',
    sandboxId: 'calculus',
  },
  {
    id: 'M11',
    nodeId: 'C3',
    rootPrereqId: 'C2',
    name: 'Extrema-Without-Sign-Change Trap',
    surfaceTrap: 'Stops at f\'(x)=0 and immediately labels x=0 of x^3 a local minimum/maximum.',
    diagnosisText: 'Fails to verify whether f\'(x) actually changes sign across a critical point.',
    sandboxId: 'calculus',
  },
  {
    id: 'M12',
    nodeId: 'C4',
    rootPrereqId: 'C3',
    name: 'Slope-Sign Accumulation Reversal',
    surfaceTrap: 'Computes definite integrals mechanically, yet expects f(x) to drop while f\'(x) is positive but decreasing toward zero.',
    diagnosisText: 'Confuses decreasing rate-of-gain (f\' > 0, f\'\' < 0) with negative net accumulation.',
    sandboxId: 'calculus',
  },
  {
    id: 'M13',
    nodeId: 'A1',
    rootPrereqId: 'A1',
    name: 'Nested-Loop Keyword Counting',
    surfaceTrap: 'Recognizes textbook 2-loop matrix code as O(n^2), yet labels sequential or halving inner loops as O(n^2) just from seeing two `for` keywords.',
    diagnosisText: 'Counts syntactic loop nesting instead of total inner-body executions.',
    sandboxId: 'big-o',
  },
  {
    id: 'M14',
    nodeId: 'A2',
    rootPrereqId: 'A1',
    name: 'Lower-Order Term Dominance Trap',
    surfaceTrap: 'Drops constants on simple monomials, yet expects 1000n + n^2 to behave linearly at large scale.',
    diagnosisText: 'Lets large linear coefficients obscure quadratic growth.',
    sandboxId: 'big-o',
  },
  {
    id: 'M15',
    nodeId: 'A2',
    rootPrereqId: 'A2',
    name: 'Big-O Means Always Faster At Small n',
    surfaceTrap: 'Recites "O(n log n) beats O(n^2)" on exams, then deploys a heavy O(n log n) routine for n=20 thinking it must be faster.',
    diagnosisText: 'Ignores constant factors when comparing algorithms at small finite inputs.',
    sandboxId: 'big-o',
  },
  {
    id: 'M16',
    nodeId: 'A3',
    rootPrereqId: 'A2',
    name: 'Linear Doubling Assumption on n log n',
    surfaceTrap: 'Knows mergesort is O(n log n), yet predicts doubling n doubles runtime or squares runtime.',
    diagnosisText: 'Fails to separate linear factor n from logarithmic depth log2(n) when scaling input size.',
    sandboxId: 'big-o',
  },
  {
    id: 'M17',
    nodeId: 'A4',
    rootPrereqId: 'A2',
    name: 'Fixed-Multiplier Crossover Blindness',
    surfaceTrap: 'Knows asymptotic rules by rote, yet cannot compute or locate where c1*n*log2(n) actually crosses c2*n^2.',
    diagnosisText: 'Cannot equate growth rates algebraically or visually to find the practical crossover n*.',
    sandboxId: 'big-o',
  },
  {
    id: 'M18',
    nodeId: 'A4',
    rootPrereqId: 'A3',
    name: 'Log-Base Irrelevance Misreading',
    surfaceTrap: 'Believes changing log base changes the asymptotic class of O(n log n) vs O(n^2).',
    diagnosisText: 'Confuses constant base conversion factors in logarithms with a new complexity tier.',
    sandboxId: 'big-o',
  },
];

export const DIAGNOSTIC_PROBES: DiagnosticProbe[] = [
  // P1
  {
    id: 'Q_P1_SURF',
    targetNodeId: 'P1',
    kind: 'surface',
    title: 'Routine Proportion Recall',
    prompt: 'In a cohort of 1,000 people, 1% have a condition. How many people in the cohort have the condition?',
    options: [
      { id: 'a', text: '10 people', isCorrect: true, explanation: '1% of 1,000 equals 10 people.' },
      { id: 'b', text: '100 people', isCorrect: false, misconceptionId: 'M01', explanation: '100 people is 10%, not 1%.' },
      { id: 'c', text: '1 person', isCorrect: false, misconceptionId: 'M01', explanation: '1 person is 0.1%, off by a factor of 10.' },
    ],
  },
  {
    id: 'Q_P1_DIAG',
    targetNodeId: 'P1',
    kind: 'diagnostic',
    title: 'False-Positive Cohort Count',
    prompt: 'A screening test has a 5% false-positive rate on healthy people. Out of 1,000 total people where 990 are healthy, roughly how many healthy people test positive?',
    options: [
      { id: 'a', text: 'About 50 healthy people (5% of 990 ≈ 50)', isCorrect: true, explanation: '5% applies to the 990 healthy people (~49.5 ≈ 50 false alarms).' },
      { id: 'b', text: 'About 5 people (5% of the 100 positives)', isCorrect: false, misconceptionId: 'M01', explanation: 'Applies 5% to the wrong subgroup.' },
      { id: 'c', text: 'Less than 1 person (5% of the 10 infected)', isCorrect: false, misconceptionId: 'M01', explanation: 'Multiplies healthy false-positive rate against the infected cohort.' },
    ],
  },
  // P2
  {
    id: 'Q_P2_SURF',
    targetNodeId: 'P2',
    kind: 'surface',
    title: 'Symbolic Conditional Notation',
    prompt: 'Which expression denotes "the probability a person actually has disease D given a positive test result +"?',
    options: [
      { id: 'a', text: 'P(D | +)', isCorrect: true, explanation: 'Conditioning event comes after the bar: given +.' },
      { id: 'b', text: 'P(+ | D)', isCorrect: false, misconceptionId: 'M02', explanation: 'P(+ | D) is sensitivity (positive given disease), the inverse.' },
      { id: 'c', text: 'P(D ∩ +)', isCorrect: false, misconceptionId: 'M02', explanation: 'Joint probability without conditioning on +.' },
    ],
  },
  {
    id: 'Q_P2_DIAG',
    targetNodeId: 'P2',
    kind: 'diagnostic',
    title: 'Conditioning Direction Inversion',
    prompt: 'A test detects a rare bug in 99% of infected laptops: P(+ | Bug) = 99%. Your laptop just flagged +. What can you immediately conclude about P(Bug | +)?',
    options: [
      { id: 'a', text: 'Nothing yet—you also need the false-positive rate and how common the bug is', isCorrect: true, explanation: 'P(+ | Bug) does not determine P(Bug | +) without prior prevalence and P(+ | no Bug).' },
      { id: 'b', text: 'There is a 99% chance my laptop has the bug', isCorrect: false, misconceptionId: 'M02', explanation: 'Prosecutor Fallacy: equates P(+ | Bug) directly with P(Bug | +).' },
      { id: 'c', text: 'There is a 1% chance my laptop has the bug', isCorrect: false, misconceptionId: 'M04', explanation: 'Confuses 1 - sensitivity with posterior probability.' },
    ],
  },
  // P3
  {
    id: 'Q_P3_SURF',
    targetNodeId: 'P3',
    kind: 'surface',
    title: 'Bayes Formula Recognition',
    prompt: 'In Bayes\' rule, why must P(D | +) multiply P(+ | D) by P(D)?',
    options: [
      { id: 'a', text: 'To weight test accuracy by the underlying prevalence of D in the population', isCorrect: true, explanation: 'P(D) anchors how many true cases exist before testing.' },
      { id: 'b', text: 'Only as a scaling factor to keep numbers below 1; it rarely changes the answer', isCorrect: false, misconceptionId: 'M03', explanation: 'Base-rate neglect: under rare priors P(D) dominates the posterior.' },
      { id: 'c', text: 'To cancel out test specificity when false positives are small', isCorrect: false, misconceptionId: 'M04', explanation: 'Specificity determines false positives and never cancels out.' },
    ],
  },
  {
    id: 'Q_P3_DIAG',
    targetNodeId: 'P3',
    kind: 'diagnostic',
    title: 'Rare-Condition Screening Paradox',
    prompt: '1% of 1,000 students carry a rare gene. A test has 99% sensitivity and 95% specificity (5% false positives). A random student tests positive. Closest chance they actually carry the gene?',
    options: [
      { id: 'a', text: '~17% (about 10 true positives vs ~50 false positives)', isCorrect: true, explanation: '10 true positives out of ~60 total positives gives 10 / 59.5 ≈ 16.8%.' },
      { id: 'b', text: '~95% to 99% because the test is accurate on both metrics', isCorrect: false, misconceptionId: 'M03', explanation: 'Classic base-rate neglect: ignores that 990 negative people × 5% = ~50 false alarms.' },
      { id: 'c', text: '~50% because sensitivity and specificity balance out', isCorrect: false, misconceptionId: 'M04', explanation: 'Assumes equal-sized true and false pools regardless of the 1% prevalence.' },
    ],
  },
  // P4
  {
    id: 'Q_P4_SURF',
    targetNodeId: 'P4',
    kind: 'surface',
    title: 'Sequential Testing Concept',
    prompt: 'When a patient gets two independent positive tests in a row, what serves as the prior for the second test?',
    options: [
      { id: 'a', text: 'The posterior probability produced after the first test', isCorrect: true, explanation: 'Sequential Bayes turns Test 1\'s posterior into Test 2\'s prior.' },
      { id: 'b', text: 'The original 1% population prevalence again', isCorrect: false, misconceptionId: 'M06', explanation: 'Re-using 1% erases what Test 1 already learned.' },
      { id: 'c', text: 'Average the two test accuracies linearly', isCorrect: false, misconceptionId: 'M05', explanation: 'Probabilities update via odds multiplication, not averaging.' },
    ],
  },
  {
    id: 'Q_P4_DIAG',
    targetNodeId: 'P4',
    kind: 'diagnostic',
    title: 'Two-Test Bayesian Update',
    prompt: 'After one positive test (90% sensitivity, 10% false positive) on a 1% prior, posterior rises to ~8.3%. An independent identical test ALSO comes back positive. What happens?',
    options: [
      { id: 'a', text: 'Posterior jumps to ~45% (9× likelihood ratio applied to ~8.3% odds)', isCorrect: true, explanation: 'Odds 8.3:91.7 multiplied by LR=9 yields ~45%.' },
      { id: 'b', text: 'Posterior stays ~8.3% because the test is only 90% accurate', isCorrect: false, misconceptionId: 'M06', explanation: 'Double-counting the initial 1% prior blocks belief accumulation.' },
      { id: 'c', text: 'Posterior adds directly to 8.3% + 90% ≈ 98%', isCorrect: false, misconceptionId: 'M05', explanation: 'Adds probability points linearly instead of multiplying odds.' },
    ],
  },

  // Calculus C1..C4
  {
    id: 'Q_C1_SURF',
    targetNodeId: 'C1',
    kind: 'surface',
    title: 'Average Rate Formula',
    prompt: 'If f(1) = 4 and f(3) = 10, what is the average rate of change on [1, 3]?',
    options: [
      { id: 'a', text: '3', isCorrect: true, explanation: '(10 - 4) / (3 - 1) = 6 / 2 = 3.' },
      { id: 'b', text: '6', isCorrect: false, misconceptionId: 'M07', explanation: 'Computed total rise Δf without dividing by run Δx = 2.' },
      { id: 'c', text: '10', isCorrect: false, misconceptionId: 'M07', explanation: 'Picked the endpoint value f(3) instead of rate of change.' },
    ],
  },
  {
    id: 'Q_C1_DIAG',
    targetNodeId: 'C1',
    kind: 'diagnostic',
    title: 'Height vs. Slope on Negative Segment',
    prompt: 'On [2, 5], f(2) = -12 and f(5) = -3. What is the sign of the average rate of change?',
    options: [
      { id: 'a', text: 'Positive (+3 per unit x), because f moves upward from -12 to -3', isCorrect: true, explanation: '(-3 - (-12)) / (5 - 2) = +9 / 3 = +3.' },
      { id: 'b', text: 'Negative, because all function values on [2, 5] are negative', isCorrect: false, misconceptionId: 'M07', explanation: 'Conflates negative height f(x) < 0 with negative change.' },
      { id: 'c', text: 'Zero, because it never crosses the x-axis', isCorrect: false, misconceptionId: 'M09', explanation: 'Crossing the axis is unrelated to rate of change.' },
    ],
  },
  {
    id: 'Q_C2_SURF',
    targetNodeId: 'C2',
    kind: 'surface',
    title: 'Power Rule Recall',
    prompt: 'For f(x) = x^2 - 4, what is f\'(1)?',
    options: [
      { id: 'a', text: '2', isCorrect: true, explanation: 'f\'(x) = 2x, so f\'(1) = 2.' },
      { id: 'b', text: '-3', isCorrect: false, misconceptionId: 'M08', explanation: 'Evaluated f(1) = -3 instead of derivative f\'(1).' },
      { id: 'c', text: '-2', isCorrect: false, misconceptionId: 'M08', explanation: 'Assigned a negative sign because f(1) = -3 is below the axis.' },
    ],
  },
  {
    id: 'Q_C2_DIAG',
    targetNodeId: 'C2',
    kind: 'diagnostic',
    title: 'Below-Axis Rising Curve',
    prompt: 'At x = 2, a smooth curve passes through (2, 0) while rising steeply from -4 to +5. What must be true about f(2) and f\'(2)?',
    options: [
      { id: 'a', text: 'f(2) = 0 and f\'(2) > 0', isCorrect: true, explanation: 'At an x-intercept where the curve rises, height is 0 while tangent slope is strictly positive.' },
      { id: 'b', text: 'f(2) = 0 so f\'(2) must equal 0', isCorrect: false, misconceptionId: 'M09', explanation: 'Confuses f(x)=0 (x-intercept) with f\'(x)=0 (flat tangent).' },
      { id: 'c', text: 'f\'(2) < 0 because it came from negative y-values', isCorrect: false, misconceptionId: 'M08', explanation: 'Confuses negative quadrant location with downward slope.' },
    ],
  },
  {
    id: 'Q_C3_SURF',
    targetNodeId: 'C3',
    kind: 'surface',
    title: 'Critical Point Definition',
    prompt: 'For f(x) = x^3, at x = 0 we get f\'(0) = 0. What kind of point is x = 0?',
    options: [
      { id: 'a', text: 'An inflection plateau, neither local min nor max, because f\' remains >= 0 on both sides', isCorrect: true, explanation: 'Extrema require a sign change in f\'(x).' },
      { id: 'b', text: 'A local minimum because f\'(0) = 0', isCorrect: false, misconceptionId: 'M11', explanation: 'Assumes every zero derivative is a min or max without checking sign change.' },
      { id: 'c', text: 'Undefined slope because concavity switches', isCorrect: false, misconceptionId: 'M10', explanation: 'f\'(0) = 0 is well-defined even when inflection occurs.' },
    ],
  },
  {
    id: 'Q_C3_DIAG',
    targetNodeId: 'C3',
    kind: 'diagnostic',
    title: 'Reading a Plotted Derivative Graph',
    prompt: 'You are shown the graph of f\'(x) (NOT f(x)). Between x=1 and x=3, the graph of f\'(x) stays POSITIVE (+6 down to +1) while sloping downward. What is f(x) doing on [1, 3]?',
    options: [
      { id: 'a', text: 'f(x) is strictly INCREASING (at a slowing rate)', isCorrect: true, explanation: 'Since f\'(x) > 0 across [1, 3], f(x) keeps climbing even though f\' itself is decreasing.' },
      { id: 'b', text: 'f(x) is DECREASING because the plotted curve slopes downward', isCorrect: false, misconceptionId: 'M10', explanation: 'Reads the derivative graph as if it were f(x) itself.' },
      { id: 'c', text: 'f(x) hits a local minimum at x=3', isCorrect: false, misconceptionId: 'M11', explanation: 'f\'(3) = +1 > 0, not a sign change through zero.' },
    ],
  },
  {
    id: 'Q_C4_SURF',
    targetNodeId: 'C4',
    kind: 'surface',
    title: 'Signed Area & Net Change',
    prompt: 'If velocity v(t) = +4 m/s from t=0 to t=2 and -1 m/s from t=2 to t=4, what is net displacement?',
    options: [
      { id: 'a', text: '+6 meters', isCorrect: true, explanation: '4*2 + (-1)*2 = +6 meters.' },
      { id: 'b', text: '+10 meters', isCorrect: false, misconceptionId: 'M12', explanation: 'Added absolute areas instead of signed net change.' },
      { id: 'c', text: '-2 meters', isCorrect: false, misconceptionId: 'M12', explanation: 'Looked only at the final negative velocity.' },
    ],
  },
  {
    id: 'Q_C4_DIAG',
    targetNodeId: 'C4',
    kind: 'diagnostic',
    title: 'Peak Height From Rate Graph',
    prompt: 'Water flows into a tank at rate R(t) liters/min. R(t) peaks at t=3 (+8 L/min), drops to +2 L/min at t=5, and crosses 0 L/min at t=7 before turning negative. When is the tank FULLEST?',
    options: [
      { id: 'a', text: 'At t = 7, when inflow rate finally stops being positive', isCorrect: true, explanation: 'Volume rises whenever R(t) > 0, reaching maximum right when R(t) crosses from + to - at t=7.' },
      { id: 'b', text: 'At t = 3, where R(t) reaches its maximum height', isCorrect: false, misconceptionId: 'M10', explanation: 'Mistook maximum inflow rate for maximum accumulated volume.' },
      { id: 'c', text: 'Water decreases from t=3 to t=7 because R(t) is falling', isCorrect: false, misconceptionId: 'M12', explanation: 'Confuses slowing inflow (still positive!) with outflow.' },
    ],
  },

  // Algorithms A1..A4
  {
    id: 'Q_A1_SURF',
    targetNodeId: 'A1',
    kind: 'surface',
    title: 'Sequential vs Nested Loop Count',
    prompt: 'A function runs one loop of length n, followed sequentially by a second separate loop of length n. Total time complexity?',
    options: [
      { id: 'a', text: 'O(n)', isCorrect: true, explanation: 'Sequential loops add: n + n = 2n ∈ O(n).' },
      { id: 'b', text: 'O(n^2)', isCorrect: false, misconceptionId: 'M13', explanation: 'Counted two `for` loops and multiplied instead of adding.' },
      { id: 'c', text: 'O(n log n)', isCorrect: false, misconceptionId: 'M13', explanation: 'No halving occurs in sequential linear loops.' },
    ],
  },
  {
    id: 'Q_A1_DIAG',
    targetNodeId: 'A1',
    kind: 'diagnostic',
    title: 'Halving Outer Loop Trap',
    prompt: 'Consider: `for (i = n; i >= 1; i /= 2) { for (j = 0; j < i; j++) work(); }`. Two nested loops appear. What is the true Big-O?',
    options: [
      { id: 'a', text: 'O(n), because n + n/2 + n/4 + ... < 2n', isCorrect: true, explanation: 'Geometric series sums to < 2n total calls to work().' },
      { id: 'b', text: 'O(n^2), because there are two nested loops', isCorrect: false, misconceptionId: 'M13', explanation: 'Syntactic loop counting misses the halving geometric bound.' },
      { id: 'c', text: 'O(n log n), because outer runs log n times and inner <= n', isCorrect: false, misconceptionId: 'M13', explanation: 'Loose upper bound; inner work halves each step, summing to 2n = O(n).' },
    ],
  },
  {
    id: 'Q_A2_SURF',
    targetNodeId: 'A2',
    kind: 'surface',
    title: 'Dominant Term Check',
    prompt: 'Which term dominates f(n) = 10,000n + 0.01n^2 as n grows arbitrarily large?',
    options: [
      { id: 'a', text: '0.01n^2 -> O(n^2)', isCorrect: true, explanation: 'Quadratic growth overtakes any linear constant factor.' },
      { id: 'b', text: '10,000n -> O(n) because 10,000 is much larger than 0.01', isCorrect: false, misconceptionId: 'M14', explanation: 'Lets large linear coefficients hide quadratic scaling.' },
      { id: 'c', text: 'O(n log n)', isCorrect: false, misconceptionId: 'M14', explanation: 'No logarithmic factor appears.' },
    ],
  },
  {
    id: 'Q_A2_DIAG',
    targetNodeId: 'A2',
    kind: 'diagnostic',
    title: 'Small-Input Constant Trap',
    prompt: 'Algo X runs in 500 * n log2(n) ops. Algo Y runs in 2 * n^2 ops. Which statement is accurate?',
    options: [
      { id: 'a', text: 'Algo Y is faster for small n (like n=20), even though Algo X wins asymptotically', isCorrect: true, explanation: 'At n=20, 2*400=800 ops << 500*20*4.32 ≈ 43,200 ops.' },
      { id: 'b', text: 'Algo X is ALWAYS faster for every n >= 2 because O(n log n) < O(n^2)', isCorrect: false, misconceptionId: 'M15', explanation: 'Treats asymptotic Big-O as an inequality holding at small n.' },
      { id: 'c', text: 'Algo Y is faster for all n because its constant 2 is smaller than 500', isCorrect: false, misconceptionId: 'M14', explanation: 'Ignores that n^2 eventually outpaces 500 n log n.' },
    ],
  },
  {
    id: 'Q_A3_SURF',
    targetNodeId: 'A3',
    kind: 'surface',
    title: 'Logarithm Doubling Behavior',
    prompt: 'If n doubles from 1,024 to 2,048, by how much does log2(n) increase?',
    options: [
      { id: 'a', text: 'It increases by +1 (from 10 to 11)', isCorrect: true, explanation: 'log2(2n) = log2(n) + 1.' },
      { id: 'b', text: 'It doubles (from 10 to 20)', isCorrect: false, misconceptionId: 'M16', explanation: 'Treats log2(n) as linear in n.' },
      { id: 'c', text: 'It quadruples', isCorrect: false, misconceptionId: 'M16', explanation: 'Confuses logarithmic growth with quadratic growth.' },
    ],
  },
  {
    id: 'Q_A3_DIAG',
    targetNodeId: 'A3',
    kind: 'diagnostic',
    title: 'Doubling Input on O(n log n)',
    prompt: 'An O(n log2 n) sorter takes 10 ms at n = 1,000 (log2 ≈ 10). Roughly how long at n = 2,000?',
    options: [
      { id: 'a', text: 'About 22 ms (2x * 11/10 = 2.2x)', isCorrect: true, explanation: 'Doubling n doubles linear work and adds only +1 to log2(n).' },
      { id: 'b', text: 'About 40 ms because both factors double (2x * 2x)', isCorrect: false, misconceptionId: 'M16', explanation: 'Assumes log2(n) doubles when n doubles.' },
      { id: 'c', text: 'It depends completely on whether we use log10 or log2', isCorrect: false, misconceptionId: 'M18', explanation: 'Changing log base multiplies by a constant that cancels out in ratios.' },
    ],
  },
  {
    id: 'Q_A4_SURF',
    targetNodeId: 'A4',
    kind: 'surface',
    title: 'Crossover Equality',
    prompt: 'How do you find the input size n* where Algo A (c1 * n log2 n) overtakes Algo B (c2 * n^2)?',
    options: [
      { id: 'a', text: 'Solve c1 * log2(n) = c2 * n for n > 1', isCorrect: true, explanation: 'Canceling n from both sides gives c1 log2(n) = c2 n.' },
      { id: 'b', text: 'It occurs immediately at n = 2 regardless of c1 and c2', isCorrect: false, misconceptionId: 'M17', explanation: 'Constant ratio c1/c2 shifts the crossover dramatically.' },
      { id: 'c', text: 'There is no finite crossover if c1 > c2', isCorrect: false, misconceptionId: 'M15', explanation: 'Exponentially outgrowing n beats log2(n) for every positive c1, c2.' },
    ],
  },
  {
    id: 'Q_A4_DIAG',
    targetNodeId: 'A4',
    kind: 'diagnostic',
    title: 'Estimating Crossover n*',
    prompt: 'Compare Fast-Naive (n^2 ops) vs Heavy-Divide (64 * n log2 n ops). Around what n does Heavy-Divide finally become faster?',
    options: [
      { id: 'a', text: 'At n > 512 (since 64 * log2(512) = 64 * 9 = 576 > 512, crossing near n ≈ 640)', isCorrect: true, explanation: 'n = 64 * log2(n) solves at ~640 (at n=512: 576 > 512; at n=1024: 640 < 1024).' },
      { id: 'b', text: 'At n = 64, because the coefficient is 64', isCorrect: false, misconceptionId: 'M17', explanation: 'Forgot the remaining log2(n) factor: at n=64, 64*6 = 384 >> 64.' },
      { id: 'c', text: 'Naive is faster up to n = 100,000 because 64 is huge', isCorrect: false, misconceptionId: 'M15', explanation: 'At n=100,000, n^2 is 10 billion while 64 n log2 n is ~106 million (94x slower!).' },
    ],
  },
];

export const TRANSFER_PROBES: Record<string, DiagnosticProbe> = {
  'base-rate': {
    id: 'TR_BASE_RATE',
    targetNodeId: 'P3',
    kind: 'diagnostic',
    isTransfer: true,
    title: 'Novel Transfer Check — Fraud Alert System',
    prompt:
      'Out of 1,000 credit card transactions, 20 are fraudulent (2% base rate). A fraud detector catches 90% of real fraud (18/20) and flags 10% of legitimate transactions as false alarms (~98 of 980). An alert triggers—what is the approximate chance it is REAL fraud?',
    options: [
      { id: 'a', text: '~15.5% (18 real fraud alerts out of ~116 total alerts)', isCorrect: true, explanation: 'Transfer verified! 18 / (18 + 98) ≈ 15.5%.' },
      { id: 'b', text: '~90% because the detector has 90% accuracy on fraud', isCorrect: false, misconceptionId: 'M02', explanation: 'Still confusing sensitivity (90%) with posterior P(Fraud | Alert).' },
      { id: 'c', text: '~80% because false alarms are only 10%', isCorrect: false, misconceptionId: 'M03', explanation: '10% of 980 legitimate transactions is 98 false alarms, swamping the 18 true cases.' },
    ],
  },
  calculus: {
    id: 'TR_CALCULUS',
    targetNodeId: 'C3',
    kind: 'diagnostic',
    isTransfer: true,
    title: 'Novel Transfer Check — Velocity & Position',
    prompt:
      'A drone’s vertical velocity v(t) = f\'(t) is plotted: from t=0 to t=4, v(t) drops steadily from +10 m/s down to +2 m/s (always above 0). What is happening to the drone’s ALTITUDE f(t)?',
    options: [
      { id: 'a', text: 'Still rising higher the whole time, just climbing more slowly', isCorrect: true, explanation: 'Transfer verified! Positive velocity v(t) > 0 always increases altitude.' },
      { id: 'b', text: 'Dropping from t=0 to t=4 because the velocity curve goes down', isCorrect: false, misconceptionId: 'M10', explanation: 'Still reading the derivative curve v(t) as if it were altitude f(t).' },
      { id: 'c', text: 'Hovering at constant height until v(t) crosses 0', isCorrect: false, misconceptionId: 'M12', explanation: 'Non-zero positive velocity accumulates positive height every second.' },
    ],
  },
  'big-o': {
    id: 'TR_BIG_O',
    targetNodeId: 'A4',
    kind: 'diagnostic',
    isTransfer: true,
    title: 'Novel Transfer Check — Choosing a Join Engine',
    prompt:
      'Hash-Join-Setup costs 32 * n * log2(n) ops. Nested-Tiny costs 4 * n^2 ops. You need to process a batch of n = 32 rows inside a tight latency budget. Which runs fewer ops?',
    options: [
      { id: 'a', text: 'Nested-Tiny (4*32^2 = 4,096 ops vs 32*32*5 = 5,120 ops), though Hash-Join wins for n >= 64', isCorrect: true, explanation: 'Transfer verified! You weighed finite constants and located the crossover between 32 and 64.' },
      { id: 'b', text: 'Hash-Join-Setup is faster even at n = 32 because O(n log n) always beats O(n^2)', isCorrect: false, misconceptionId: 'M15', explanation: 'At n=32, 32*log2(32) = 160 > 4*32 = 128.' },
      { id: 'c', text: 'Nested-Tiny stays faster forever because 4 < 32', isCorrect: false, misconceptionId: 'M14', explanation: 'Once n >= 64, n^2 outgrows 8 * n log2(n).' },
    ],
  },
};

export const NODE_MAP = new Map<string, ConceptNode>(DAG_NODES.map((n) => [n.id, n]));
export const MISCONCEPTION_MAP = new Map<string, Misconception>(MISCONCEPTIONS.map((m) => [m.id, m]));
