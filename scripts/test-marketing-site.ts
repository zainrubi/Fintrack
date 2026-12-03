import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {
  MarketingContainer,
  MarketingLayout,
  MarketingHeader,
  MarketingFooter,
  MarketingCTA,
  FeatureCard,
  SectionHeading,
  HeroDashboardPreview,
  ZbbPlanPreview,
  PeriodWorkflowPreview,
  HandwrittenNote,
  HoverLiftCard,
  HeroPreviewEntrance,
  HomeStructureLens,
  HomeModulesCarousel,
  HomeBudgetInteractiveCard,
  HomePeriodFocusTabs,
  JitterSalaryShowcase,
  FeaturesSalaryActivities,
  FeaturesExpenseInspector,
  FeaturesSavingsProgress,
  FeaturesReportsRangeCard,
  FeaturesArchiveSelector,
  HowItWorksInteractiveWalkthrough,
  HowItWorksRoutineChecklist,
  AboutPhilosophyLens,
  AboutPrinciplesAccordion,
  AboutDisciplineLog,
} from '../components/marketing';
import {
  WatermelonMotionProvider,
  ShimmerButton,
  ShimmerLink,
  ContinuousTabs,
  ActivitiesCard,
  FluidTabs,
  DiscreteTabs,
  BudgetCard,
  CardSplitAccordion,
  StepIndicator,
  StepPager,
  LabeledProgressIndicator,
  TransactionList,
  OnboardingChecklist,
  MinimalCarousel,
} from '../components/watermelon';

import { CloudShader } from '../components/ui/cloud-shader';

console.log('--- Running Fintrack Marketing & Watermelon UI Verification ---');

// 1. Verify shared marketing & interactive showcase exports
const marketingExports = [
  MarketingContainer,
  MarketingLayout,
  MarketingHeader,
  MarketingFooter,
  MarketingCTA,
  FeatureCard,
  SectionHeading,
  HeroDashboardPreview,
  ZbbPlanPreview,
  PeriodWorkflowPreview,
  HandwrittenNote,
  HoverLiftCard,
  HeroPreviewEntrance,
  HomeStructureLens,
  HomeModulesCarousel,
  HomeBudgetInteractiveCard,
  HomePeriodFocusTabs,
  JitterSalaryShowcase,
  FeaturesSalaryActivities,
  FeaturesExpenseInspector,
  FeaturesSavingsProgress,
  FeaturesReportsRangeCard,
  FeaturesArchiveSelector,
  HowItWorksInteractiveWalkthrough,
  HowItWorksRoutineChecklist,
  AboutPhilosophyLens,
  AboutPrinciplesAccordion,
  AboutDisciplineLog,
];
for (const fn of marketingExports) {
  assert(typeof fn === 'function', 'Every marketing component export must be a valid function');
}
assert(typeof CloudShader === 'function', 'CloudShader must be exported cleanly');
console.log(`  PASS: All ${marketingExports.length} marketing & interactive components + CloudShader exported cleanly.`);

// 2. Verify all 13 distinct Watermelon UI components + motion provider
const watermelonExports = [
  WatermelonMotionProvider,
  ShimmerButton,
  ShimmerLink,
  ContinuousTabs,
  ActivitiesCard,
  FluidTabs,
  DiscreteTabs,
  BudgetCard,
  CardSplitAccordion,
  StepIndicator,
  StepPager,
  LabeledProgressIndicator,
  TransactionList,
  OnboardingChecklist,
  MinimalCarousel,
];
for (const fn of watermelonExports) {
  assert(typeof fn === 'function', 'Every Watermelon UI component export must be a valid function');
}
console.log(`  PASS: All ${watermelonExports.length} Watermelon UI exports verified cleanly.`);

// 3. Verify exact 4 marketing routes and no conflicting root app/page.tsx
const rootDir = process.cwd();
assert(
  !fs.existsSync(path.join(rootDir, 'app/page.tsx')),
  'Legacy gateway app/page.tsx must be removed so app/(marketing)/page.tsx serves /'
);

const marketingRoutes = [
  'app/(marketing)/layout.tsx',
  'app/(marketing)/page.tsx',
  'app/(marketing)/features/page.tsx',
  'app/(marketing)/how-it-works/page.tsx',
  'app/(marketing)/about/page.tsx',
];

for (const routeFile of marketingRoutes) {
  assert(
    fs.existsSync(path.join(rootDir, routeFile)),
    `Missing marketing route file: ${routeFile}`
  );
}
console.log('  PASS: All 4 public marketing routes and shared layout exist.');

// 4. Verify all local editorial & product photography assets exist
const localImages = [
  'public/images/home-planning.jpg',
  'public/images/how-it-works-routine.jpg',
  'public/images/about-planning.jpg',
  'public/images/about-clarity.jpg',
  'public/images/features-workspace.jpg',
  'public/images/features-budgeting.jpg',
  'public/images/features-expenses.jpg',
  'public/images/features-savings.jpg',
  'public/images/features-reports.jpg',
];
for (const imgPath of localImages) {
  assert(fs.existsSync(path.join(rootDir, imgPath)), `Missing local image: ${imgPath}`);
}
assert(
  fs.existsSync(path.join(rootDir, 'public/media/fintrack-plan-salary-scene.mp4')),
  'Missing Jitter showcase MP4: public/media/fintrack-plan-salary-scene.mp4'
);
console.log(`  PASS: All ${localImages.length} local photographs + Jitter MP4 verified.`);

// 5. Verify prohibited banking terminology is absent from marketing & Watermelon copy
const prohibitedPhrases = [
  'Bank Balance',
  'Verified Cash',
  'Net Deposited',
  'Available to Spend',
];

const filesToScan = [
  ...marketingRoutes,
  'components/marketing/product-preview.tsx',
  'components/marketing/marketing-footer.tsx',
  'components/marketing/marketing-cta.tsx',
  'components/marketing/home-interactive.tsx',
  'components/marketing/features-interactive.tsx',
  'components/marketing/how-it-works-interactive.tsx',
  'components/marketing/about-interactive.tsx',
  'components/watermelon/budget-card.tsx',
  'components/watermelon/transaction-list.tsx',
  'components/watermelon/card-split-accordian.tsx',
  'components/watermelon/onboarding-checklist.tsx',
  'components/watermelon/minimal-carousel.tsx',
];

for (const relPath of filesToScan) {
  const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
  for (const phrase of prohibitedPhrases) {
    assert(
      !content.toLowerCase().includes(phrase.toLowerCase()),
      `Prohibited banking phrase "${phrase}" found in ${relPath}`
    );
  }
}
console.log('  PASS: Marketing & Watermelon UI copy strictly avoids prohibited banking terminology.');

// 6. Verify required headlines and ZBB demo numbers are present
const homeContent = fs.readFileSync(path.join(rootDir, 'app/(marketing)/page.tsx'), 'utf8');
assert(homeContent.includes('Take Control of'), 'Home hero headline missing');
assert(homeContent.includes('Every Rupee.'), 'Home hero headline tagline missing');
assert(
  homeContent.includes('Knowing Your Salary Is Easy. Knowing Where It Goes Is the Challenge.'),
  'Home problem/solution headline missing'
);
assert(homeContent.includes('PKR 100,000'), 'ZBB demo Recorded Salary missing');
assert(homeContent.includes('PKR 55,000'), 'ZBB demo Planned Expenses missing');
assert(homeContent.includes('PKR 25,000'), 'ZBB demo Planned Savings missing');
assert(homeContent.includes('PKR 20,000'), 'ZBB demo Unallocated Budget missing');

const howContent = fs.readFileSync(
  path.join(rootDir, 'app/(marketing)/how-it-works/page.tsx'),
  'utf8'
);
assert(
  howContent.includes('A Clearer Financial Routine in') && howContent.includes('Four Simple Steps.'),
  'How It Works headline missing'
);

const aboutContent = fs.readFileSync(
  path.join(rootDir, 'app/(marketing)/about/page.tsx'),
  'utf8'
);
assert(
  aboutContent.includes('A More Thoughtful Way to Manage') && aboutContent.includes('Personal Finances.'),
  'About headline missing'
);
console.log('  PASS: Required headlines, demo figures, and CTA content verified.');

// 7. Verify Cloud Shader is absent from homepage and integrated on /login & /register
assert(
  !homeContent.includes('CloudShader') && !homeContent.includes('HomeCloudCTA'),
  'Cloud Shader must be removed from homepage'
);
assert(
  homeContent.includes('<JitterSalaryShowcase />'),
  'Homepage must render JitterSalaryShowcase'
);
assert(
  homeContent.includes('<MarketingCTA />'),
  'Homepage final CTA must restore MarketingCTA'
);
const loginContent = fs.readFileSync(path.join(rootDir, 'app/(auth)/login/page.tsx'), 'utf8');
const registerContent = fs.readFileSync(path.join(rootDir, 'app/(auth)/register/page.tsx'), 'utf8');
assert(
  loginContent.includes('AuthCloudBackground') && registerContent.includes('AuthCloudBackground'),
  'Both /login and /register must use shared AuthCloudBackground'
);
console.log('  PASS: Cloud Shader removed from homepage and integrated on /login & /register.');

// 8. Verify existing auth & protected app routes remain intact
const preservedAuthAndAppRoutes = [
  'app/(auth)/login/page.tsx',
  'app/(auth)/register/page.tsx',
  'app/(auth)/onboarding/page.tsx',
  'app/(app)/layout.tsx',
  'app/(app)/dashboard/page.tsx',
];
for (const file of preservedAuthAndAppRoutes) {
  assert(fs.existsSync(path.join(rootDir, file)), `Preserved route missing: ${file}`);
}
console.log('  PASS: Existing auth and protected application routes verified intact.');

console.log('\n--- Marketing & Watermelon UI Verification Summary: ALL PASSED (0 failures) ---');
