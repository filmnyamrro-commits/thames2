import {
  DifficultyLevel,
  GradeLevel,
  MathOperation,
  MathQuestion,
} from '../types/game';

const LEVEL_OPERATIONS: Record<DifficultyLevel, MathOperation[]> = {
  easy: ['addition'],
  medium: ['subtraction'],
  hard: ['multiplication', 'division'],
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildOptions(correct: number): number[] {
  const candidates = new Set<number>([correct]);
  const offsets =
    correct >= 200
      ? [-100, -50, -20, -10, -5, -2, -1, 1, 2, 5, 10, 20, 50, 100]
      : correct >= 50
      ? [-20, -10, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10, 20]
      : [-10, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10, 12];

  let safety = 0;
  while (candidates.size < 4 && safety < 100) {
    safety++;
    const offset = offsets[randomInt(0, offsets.length - 1)];
    const candidate = correct + offset;
    if (candidate >= 0 && candidate !== correct) {
      candidates.add(candidate);
    }
  }

  let fallback = 1;
  while (candidates.size < 4) {
    if (!candidates.has(correct + fallback)) {
      candidates.add(correct + fallback);
    }
    fallback++;
  }

  return shuffleArray(Array.from(candidates));
}

type DifficultyTier = 0 | 1 | 2;

function generateQuestionBySpec(
  operation: MathOperation,
  grade: GradeLevel = 'grade4',
  tier?: DifficultyTier
): MathQuestion {
  const activeTier: DifficultyTier = tier ?? (randomInt(0, 2) as DifficultyTier);
  let expression = '';
  let correctAnswer = 0;

  switch (operation) {
    case 'addition': {
      let a = 0;
      let b = 0;
      if (grade === 'grade1') {
        if (activeTier === 0) {
          a = randomInt(1, 5);
          b = randomInt(1, 5);
        } else if (activeTier === 1) {
          a = randomInt(2, 9);
          b = randomInt(2, 9);
        } else {
          a = randomInt(10, 15);
          b = randomInt(1, 20 - a);
        }
      } else if (grade === 'grade2') {
        if (activeTier === 0) {
          a = randomInt(2, 9);
          b = randomInt(2, 9);
        } else if (activeTier === 1) {
          a = randomInt(10, 89);
          b = randomInt(1, Math.min(9, 99 - a));
        } else {
          a = randomInt(10, 79);
          b = randomInt(10, 99 - a);
        }
      } else if (grade === 'grade3') {
        if (activeTier === 0) {
          a = randomInt(12, 48);
          b = randomInt(11, 49);
        } else if (activeTier === 1) {
          a = randomInt(35, 99);
          b = randomInt(15, 95);
        } else {
          a = randomInt(100, 199);
          b = randomInt(25, 140);
        }
      } else if (grade === 'grade4') {
        if (activeTier === 0) {
          a = randomInt(25, 95);
          b = randomInt(25, 95);
        } else if (activeTier === 1) {
          a = randomInt(100, 290);
          b = randomInt(35, 195);
        } else {
          a = randomInt(150, 480);
          b = randomInt(120, 480);
        }
      } else if (grade === 'grade5') {
        if (activeTier === 0) {
          a = randomInt(120, 350);
          b = randomInt(110, 350);
        } else if (activeTier === 1) {
          a = randomInt(250, 650);
          b = randomInt(180, 490);
        } else {
          a = randomInt(400, 950);
          b = randomInt(250, 950);
        }
      } else {
        // grade6
        if (activeTier === 0) {
          a = randomInt(250, 750);
          b = randomInt(250, 750);
        } else if (activeTier === 1) {
          a = randomInt(500, 1450);
          b = randomInt(450, 1250);
        } else {
          a = randomInt(850, 2400);
          b = randomInt(750, 2200);
        }
      }
      correctAnswer = a + b;
      expression = `${a} + ${b}`;
      break;
    }
    case 'subtraction': {
      let b = 0;
      let result = 0;
      if (grade === 'grade1') {
        if (activeTier === 0) {
          b = randomInt(1, 4);
          result = randomInt(1, 6);
        } else if (activeTier === 1) {
          b = randomInt(2, 7);
          result = randomInt(2, 8);
        } else {
          b = randomInt(3, 9);
          result = randomInt(3, 20 - b);
        }
      } else if (grade === 'grade2') {
        if (activeTier === 0) {
          b = randomInt(4, 14);
          result = randomInt(3, 15);
        } else if (activeTier === 1) {
          b = randomInt(12, 24);
          result = randomInt(14, 28);
        } else {
          b = randomInt(18, 35);
          result = randomInt(20, 45);
        }
      } else if (grade === 'grade3') {
        if (activeTier === 0) {
          b = randomInt(12, 35);
          result = randomInt(15, 45);
        } else if (activeTier === 1) {
          b = randomInt(25, 65);
          result = randomInt(25, 85);
        } else {
          b = randomInt(45, 110);
          result = randomInt(45, 140);
        }
      } else if (grade === 'grade4') {
        if (activeTier === 0) {
          b = randomInt(25, 75);
          result = randomInt(25, 95);
        } else if (activeTier === 1) {
          b = randomInt(55, 165);
          result = randomInt(65, 195);
        } else {
          b = randomInt(110, 280);
          result = randomInt(120, 350);
        }
      } else if (grade === 'grade5') {
        if (activeTier === 0) {
          b = randomInt(110, 290);
          result = randomInt(120, 320);
        } else if (activeTier === 1) {
          b = randomInt(180, 450);
          result = randomInt(190, 480);
        } else {
          b = randomInt(250, 620);
          result = randomInt(260, 680);
        }
      } else {
        // grade6
        if (activeTier === 0) {
          b = randomInt(220, 580);
          result = randomInt(240, 620);
        } else if (activeTier === 1) {
          b = randomInt(420, 950);
          result = randomInt(420, 1050);
        } else {
          b = randomInt(650, 1450);
          result = randomInt(650, 1650);
        }
      }
      const a = b + result;
      correctAnswer = result;
      expression = `${a} − ${b}`;
      break;
    }
    case 'multiplication': {
      let a = 0;
      let b = 0;
      if (grade === 'grade1') {
        if (activeTier === 0) {
          a = 2;
          b = randomInt(1, 5);
        } else if (activeTier === 1) {
          a = randomInt(2, 4);
          b = randomInt(2, 5);
        } else {
          a = randomInt(2, 5);
          b = randomInt(3, 5);
        }
      } else if (grade === 'grade2') {
        const g2Factors = [2, 3, 4, 5, 10];
        a = g2Factors[randomInt(0, g2Factors.length - 1)];
        b = activeTier === 0 ? randomInt(2, 5) : activeTier === 1 ? randomInt(3, 7) : randomInt(4, 9);
      } else if (grade === 'grade3') {
        if (activeTier === 0) {
          a = randomInt(2, 5);
          b = randomInt(2, 8);
        } else if (activeTier === 1) {
          a = randomInt(4, 8);
          b = randomInt(3, 9);
        } else {
          a = randomInt(6, 10);
          b = randomInt(4, 10);
        }
      } else if (grade === 'grade4') {
        if (activeTier === 0) {
          a = randomInt(2, 5);
          b = randomInt(2, 9);
        } else if (activeTier === 1) {
          a = randomInt(5, 9);
          b = randomInt(4, 10);
        } else {
          a = randomInt(6, 12);
          b = randomInt(7, 12);
        }
      } else if (grade === 'grade5') {
        if (activeTier === 0) {
          a = randomInt(6, 12);
          b = randomInt(4, 9);
        } else if (activeTier === 1) {
          a = randomInt(11, 18);
          b = randomInt(3, 9);
        } else {
          a = randomInt(12, 25);
          b = randomInt(4, 12);
        }
      } else {
        // grade6
        if (activeTier === 0) {
          a = randomInt(12, 20);
          b = randomInt(4, 9);
        } else if (activeTier === 1) {
          a = randomInt(14, 28);
          b = randomInt(6, 12);
        } else {
          a = randomInt(15, 35);
          b = randomInt(8, 15);
        }
      }
      correctAnswer = a * b;
      expression = `${a} × ${b}`;
      break;
    }
    case 'division': {
      let divisor = 0;
      let quotient = 0;
      if (grade === 'grade1') {
        divisor = activeTier === 0 ? 2 : randomInt(2, 3);
        quotient = activeTier === 0 ? randomInt(1, 5) : randomInt(2, 5);
      } else if (grade === 'grade2') {
        const g2Divisors = [2, 3, 4, 5, 10];
        divisor = g2Divisors[randomInt(0, g2Divisors.length - 1)];
        quotient =
          activeTier === 0 ? randomInt(2, 5) : activeTier === 1 ? randomInt(3, 7) : randomInt(4, 9);
      } else if (grade === 'grade3') {
        if (activeTier === 0) {
          divisor = randomInt(2, 5);
          quotient = randomInt(2, 8);
        } else if (activeTier === 1) {
          divisor = randomInt(4, 8);
          quotient = randomInt(3, 9);
        } else {
          divisor = randomInt(6, 10);
          quotient = randomInt(4, 10);
        }
      } else if (grade === 'grade4') {
        if (activeTier === 0) {
          divisor = randomInt(2, 5);
          quotient = randomInt(2, 9);
        } else if (activeTier === 1) {
          divisor = randomInt(4, 9);
          quotient = randomInt(4, 10);
        } else {
          divisor = randomInt(6, 12);
          quotient = randomInt(6, 12);
        }
      } else if (grade === 'grade5') {
        if (activeTier === 0) {
          divisor = randomInt(3, 8);
          quotient = randomInt(5, 12);
        } else if (activeTier === 1) {
          divisor = randomInt(4, 12);
          quotient = randomInt(8, 15);
        } else {
          divisor = randomInt(6, 15);
          quotient = randomInt(10, 20);
        }
      } else {
        // grade6
        if (activeTier === 0) {
          divisor = randomInt(4, 12);
          quotient = randomInt(8, 16);
        } else if (activeTier === 1) {
          divisor = randomInt(6, 15);
          quotient = randomInt(10, 22);
        } else {
          divisor = randomInt(8, 18);
          quotient = randomInt(12, 25);
        }
      }
      const dividend = divisor * quotient;
      correctAnswer = quotient;
      expression = `${dividend} ÷ ${divisor}`;
      break;
    }
  }

  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    operation,
    expression,
    correctAnswer,
    options: buildOptions(correctAnswer),
  };
}

export function generateMathQuestion(
  level: DifficultyLevel = 'easy',
  grade: GradeLevel = 'grade4',
  preferredOp?: MathOperation
): MathQuestion {
  const operations = LEVEL_OPERATIONS[level];
  const operation = preferredOp ?? operations[randomInt(0, operations.length - 1)];
  return generateQuestionBySpec(operation, grade);
}

export function createTwoPlayerQuestionSchedules(
  level: DifficultyLevel,
  grade: GradeLevel,
  diamondsPerPlayer: number
): [MathQuestion[], MathQuestion[]] {
  const operations = LEVEL_OPERATIONS[level];
  const specs: { operation: MathOperation; tier: DifficultyTier }[] = [];

  for (let i = 0; i < diamondsPerPlayer; i++) {
    const operation = operations[i % operations.length];
    const tier = (i % 3) as DifficultyTier;
    specs.push({ operation, tier });
  }

  const shuffledSpecs = shuffleArray(specs);
  const player1Questions: MathQuestion[] = [];
  const player2Questions: MathQuestion[] = [];

  for (const spec of shuffledSpecs) {
    const q1 = generateQuestionBySpec(spec.operation, grade, spec.tier);
    let q2 = generateQuestionBySpec(spec.operation, grade, spec.tier);
    let attempts = 0;
    while (q2.expression === q1.expression && attempts < 6) {
      q2 = generateQuestionBySpec(spec.operation, grade, spec.tier);
      attempts++;
    }
    player1Questions.push(q1);
    player2Questions.push(q2);
  }

  return [player1Questions, player2Questions];
}
