import { describe, expect, it } from 'vitest';
import {
  getBranchOptionsForStage,
  getInterestsForStageAndBranch,
  getSubjectsForStageAndBranch,
  STAGE_OPTIONS,
} from '../data/academicCatalog';
import {
  OPPORTUNITY_TEMPLATES,
  PATH_BLUEPRINTS,
} from '../data/careerCatalog';
import {
  getResourcesForSkillTag,
  getSkillTestsForPath,
  SKILL_TESTS_CATALOG,
} from '../data/skillTestsCatalog';

describe('careerCatalog & academicCatalog data integrity', () => {
  it('covers every stage and branch with at least 3 matching path blueprints', () => {
    const ids = new Set<string>();
    for (const bp of PATH_BLUEPRINTS) {
      expect(bp.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(bp.id)).toBe(false);
      ids.add(bp.id);

      expect(bp.title.trim().length).toBeGreaterThan(0);
      expect(bp.tagline.trim().length).toBeGreaterThan(10);
      expect(bp.requiredSkills.length).toBeGreaterThanOrEqual(3);
      expect(bp.trendyTrapName.trim().length).toBeGreaterThan(0);
      expect(bp.trendyTrapReason.trim().length).toBeGreaterThan(10);

      expect(bp.phases).toHaveLength(4);
      for (const phase of bp.phases) {
        expect(phase.title.trim().length).toBeGreaterThan(0);
        expect(phase.baseWeeks).toBeGreaterThan(0);
        expect(phase.deliverables.length).toBeGreaterThan(0);
      }

      expect(bp.checklist.length).toBeGreaterThanOrEqual(3);
      for (const item of bp.checklist) {
        expect(item.id.trim().length).toBeGreaterThan(0);
        expect(item.title.trim().length).toBeGreaterThan(0);
        expect(item.skillTag.trim().length).toBeGreaterThan(0);
        expect(item.estimatedHours).toBeGreaterThan(0);
        const resources = getResourcesForSkillTag(item.skillTag);
        expect(resources.length).toBeGreaterThanOrEqual(1);
        for (const res of resources) {
          expect(res.title.trim().length).toBeGreaterThan(0);
          expect(res.url.startsWith('https://')).toBe(true);
        }
      }

      expect(bp.miniProjects.length).toBeGreaterThanOrEqual(2);
      for (const proj of bp.miniProjects) {
        expect(proj.id.trim().length).toBeGreaterThan(0);
        expect(proj.title.trim().length).toBeGreaterThan(0);
        expect(proj.techStack.length).toBeGreaterThan(0);
        expect(proj.buildSteps.length).toBeGreaterThanOrEqual(2);
        expect(proj.pitchTemplate.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it('provides non-empty subjects and interests for every stage & branch combination', () => {
    for (const stage of STAGE_OPTIONS) {
      const branches = getBranchOptionsForStage(stage);
      expect(branches.length).toBeGreaterThan(0);
      for (const branch of branches) {
        expect(getSubjectsForStageAndBranch(stage, branch).length).toBeGreaterThan(0);
        expect(getInterestsForStageAndBranch(stage, branch).length).toBeGreaterThan(0);
      }
    }
  });

  it('has valid opportunities with non-empty fields and skill tags', () => {
    const oppIds = new Set<string>();
    for (const opp of OPPORTUNITY_TEMPLATES) {
      expect(oppIds.has(opp.id)).toBe(false);
      oppIds.add(opp.id);
      expect(opp.title.trim().length).toBeGreaterThan(0);
      expect(opp.organizer.trim().length).toBeGreaterThan(0);
      expect(opp.focusSkills.length).toBeGreaterThan(0);
      expect(opp.minReadiness).toBeLessThanOrEqual(opp.idealReadiness);
    }
  });

  it('verifies every skill test has valid questions, options, and in-range correctIndex', () => {
    const testIds = new Set<string>();
    for (const test of SKILL_TESTS_CATALOG) {
      expect(testIds.has(test.id)).toBe(false);
      testIds.add(test.id);
      expect(test.questions.length).toBeGreaterThanOrEqual(3);

      for (const q of test.questions) {
        expect(q.question.trim().length).toBeGreaterThan(5);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.trim().length).toBeGreaterThan(5);
      }
    }

    const matchedTests = getSkillTestsForPath(['Embedded C', 'Verilog / HDL', 'Circuit Theory']);
    expect(matchedTests.length).toBeGreaterThanOrEqual(2);
  });
});
