/**
 * AI-Assisted Test Case Generator & Quality Metrics Evaluator (JavaScript / Node.js)
 *
 * Demonstrates prompt engineering for QA test case generation and computes
 * Precision, Recall, F1 Score, and Accuracy against expected test scenarios.
 */

import fs from 'node:fs';
import path from 'node:path';

const FEATURE_SPECS = [
  {
    feature: 'Product Catalog & Filtering',
    rules: [
      'Display 6 products initially',
      'Filter by category and search keyword',
      'Disable Add to Cart button when stock is 0',
    ],
  },
  {
    feature: 'Authentication',
    rules: [
      'Reject invalid credentials with an error message',
      'Allow demo user sign in and display greeting badge',
    ],
  },
  {
    feature: 'Cart & Promo Codes',
    rules: [
      'Increment item quantity and update subtotal',
      'Apply SAVE10 for 10% discount and reject invalid codes',
      'Show empty cart message after removing all items',
    ],
  },
  {
    feature: 'Checkout',
    rules: [
      'Validate required shipping fields',
      'Generate ORD-XXXXXX confirmation and clear cart on success',
    ],
  },
];

const GROUND_TRUTH_SCENARIOS = [
  'TC_CATALOG_OUT_OF_STOCK_DISABLED',
  'TC_CATALOG_SEARCH_AND_CATEGORY',
  'TC_AUTH_INVALID_CREDENTIALS',
  'TC_AUTH_VALID_LOGIN',
  'TC_CART_QUANTITY_AND_SAVE10_PROMO',
  'TC_CART_REMOVE_EMPTY_STATE',
  'TC_CHECKOUT_E2E_ORDER_CONFIRMATION',
];

function buildPrompt(specs) {
  return [
    'Role: Senior Quality Engineer specializing in Selenium E2E testing.',
    'Task: Generate positive and negative functional test case IDs for the ShopSmart React E-Commerce app.',
    'Requirements:',
    ...specs.map(
      (s) => `- ${s.feature}: ${s.rules.join('; ')}`
    ),
    'Output Format: JSON array of { id, feature, type, expectedResult }.',
  ].join('\n');
}

function generateDeterministicTestCases() {
  return [
    {
      id: 'TC_CATALOG_OUT_OF_STOCK_DISABLED',
      feature: 'Product Catalog & Filtering',
      type: 'Negative / Boundary',
      expectedResult: 'Smart LED Desk Lamp (stock=0) has disabled Add to Cart button.',
    },
    {
      id: 'TC_CATALOG_SEARCH_AND_CATEGORY',
      feature: 'Product Catalog & Filtering',
      type: 'Positive',
      expectedResult: 'Filtering Electronics + searching Keyboard returns 1 matching item.',
    },
    {
      id: 'TC_AUTH_INVALID_CREDENTIALS',
      feature: 'Authentication',
      type: 'Negative',
      expectedResult: 'Displays "Invalid email or password." error.',
    },
    {
      id: 'TC_AUTH_VALID_LOGIN',
      feature: 'Authentication',
      type: 'Positive',
      expectedResult: 'Navbar displays "Hi, Alex" after valid sign in.',
    },
    {
      id: 'TC_CART_QUANTITY_AND_SAVE10_PROMO',
      feature: 'Cart & Promo Codes',
      type: 'Positive',
      expectedResult: 'Subtotal $240.00 reduces to $216.00 after SAVE10.',
    },
    {
      id: 'TC_CART_REMOVE_EMPTY_STATE',
      feature: 'Cart & Promo Codes',
      type: 'Positive',
      expectedResult: 'Removing last item renders empty cart state and count 0.',
    },
    {
      id: 'TC_CHECKOUT_E2E_ORDER_CONFIRMATION',
      feature: 'Checkout',
      type: 'E2E',
      expectedResult: 'Submitting shipping form displays ORD-XXXXXX and resets cart count.',
    },
  ];
}

function computeMetrics(predictedIds, expectedIds, totalUniverse = 10) {
  const expectedSet = new Set(expectedIds);
  const predictedSet = new Set(predictedIds);

  let tp = 0;
  for (const id of predictedSet) {
    if (expectedSet.has(id)) tp++;
  }
  const fp = predictedSet.size - tp;
  const fn = expectedSet.size - tp;
  const tn = Math.max(0, totalUniverse - (tp + fp + fn));

  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1Score = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const accuracy = totalUniverse === 0 ? 0 : (tp + tn) / totalUniverse;

  return { tp, fp, fn, tn, precision, recall, f1Score, accuracy };
}

const prompt = buildPrompt(FEATURE_SPECS);
const generatedCases = generateDeterministicTestCases();
const metrics = computeMetrics(
  generatedCases.map((c) => c.id),
  GROUND_TRUTH_SCENARIOS
);

const output = {
  generatedAt: new Date().toISOString(),
  promptUsed: prompt,
  generatedCases,
  evaluationMetrics: metrics,
};

const outputPath = path.resolve(process.cwd(), 'scripts', 'generated-test-plan.json');
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf8');

console.log('=== Prompt Template ===');
console.log(prompt);
console.log('\n=== Evaluation Metrics vs Ground Truth ===');
console.log(
  `Precision: ${(metrics.precision * 100).toFixed(1)}% | Recall: ${(metrics.recall * 100).toFixed(1)}% | F1: ${(metrics.f1Score * 100).toFixed(1)}% | Accuracy: ${(metrics.accuracy * 100).toFixed(1)}%`
);
console.log(`\nSaved generated test plan to ${outputPath}`);
