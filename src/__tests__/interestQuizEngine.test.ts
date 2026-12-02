import { describe, expect, it } from 'vitest';
import {
  getBranchOptionsForStage,
  STAGE_OPTIONS,
} from '../data/academicCatalog';
import { INITIAL_BLANK_PROFILE } from '../data/careerCatalog';
import {
  INTEREST_QUIZ_QUESTIONS,
  scoreInterestQuiz,
} from '../engine/interestQuizEngine';
import { generateLocalCareerPaths } from '../engine/localReasoning';
import { StudentProfile, StudentStage } from '../types/careeros';

function buildProfile(stage: StudentStage, branch: string): StudentProfile {
  return {
    ...INITIAL_BLANK_PROFILE,
    name: 'Test Student',
    stage,
    branch,
    weeklyHours: 10,
  };
}

describe('interestQuizEngine', () => {
  it('exposes 7 structured questions with non-empty options and signal tags', () => {
    expect(INTEREST_QUIZ_QUESTIONS).toHaveLength(7);
    for (const q of INTEREST_QUIZ_QUESTIONS) {
      expect(q.id).toBeTruthy();
      expect(q.prompt.length).toBeGreaterThan(10);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      for (const opt of q.options) {
        expect(opt.id).toBeTruthy();
        expect(opt.label.length).toBeGreaterThan(5);
        expect(opt.signalTags.length).toBeGreaterThan(0);
      }
    }
  });

  it('sorts software & AI answers toward Full-Stack or Applied AI paths for B.Tech CSE', () => {
    const profile = buildProfile(
      'B.Tech 2nd Year',
      'Computer Science & Engineering (CSE / AI & DS)',
    );
    const candidates = generateLocalCareerPaths(profile);

    const webAiAnswers: Record<string, string> = {
      'iq-1': 'iq-1-a',
      'iq-2': 'iq-2-a',
      'iq-3': 'iq-3-a',
      'iq-4': 'iq-4-a',
      'iq-5': 'iq-5-a',
      'iq-6': 'iq-6-c',
      'iq-7': 'iq-7-a',
    };

    const result = scoreInterestQuiz(webAiAnswers, profile, candidates);

    expect(result.rankedPaths).toHaveLength(3);
    expect(['fullstack-product', 'applied-ai-builder']).toContain(result.topPath.pathId);
    expect(result.topPath.quizScorePercent).toBeGreaterThanOrEqual(75);
    expect(result.recommendedPace).toBe('Fast-Track & High-Risk');
    expect(result.recommendedInterests.length).toBeGreaterThan(0);
    expect(result.recommendedStrengths.length).toBeGreaterThan(0);
  });

  it('produces branch-sorted quiz matches across Class 10, Intermediate, and B.Tech CSE/ECE/EEE/ME/CE', () => {
    const hardwareAnswers: Record<string, string> = {
      'iq-1': 'iq-1-b',
      'iq-2': 'iq-2-b',
      'iq-3': 'iq-3-a',
      'iq-4': 'iq-4-b',
      'iq-5': 'iq-5-b',
      'iq-6': 'iq-6-a',
      'iq-7': 'iq-7-b',
    };

    const cadMechAnswers: Record<string, string> = {
      'iq-1': 'iq-1-c',
      'iq-2': 'iq-2-c',
      'iq-3': 'iq-3-c',
      'iq-4': 'iq-4-c',
      'iq-5': 'iq-5-b',
      'iq-6': 'iq-6-b',
      'iq-7': 'iq-7-b',
    };

    for (const stage of STAGE_OPTIONS) {
      const branches = getBranchOptionsForStage(stage);
      expect(branches.length).toBeGreaterThan(0);

      for (const branch of branches) {
        const profile = buildProfile(stage, branch);
        const paths = generateLocalCareerPaths(profile);
        expect(paths).toHaveLength(3);

        const isDesignBranch =
          branch.includes('Mechanical') || branch.includes('Civil');
        const answers = isDesignBranch ? cadMechAnswers : hardwareAnswers;
        const quizResult = scoreInterestQuiz(answers, profile, paths);

        expect(quizResult.rankedPaths.length).toBe(3);
        expect(
          paths.some((p) => p.id === quizResult.topPath.pathId),
        ).toBe(true);
        expect(quizResult.summary).toContain(quizResult.topPath.title);
      }
    }
  });

  it('specifically aligns ECE, EEE, Mechanical, and Civil students to core branch paths', () => {
    const eceProfile = buildProfile(
      'B.Tech 2nd Year',
      'Electronics & Communication Engineering (ECE)',
    );
    const eceResult = scoreInterestQuiz(
      {
        'iq-1': 'iq-1-b',
        'iq-2': 'iq-2-b',
        'iq-4': 'iq-4-b',
        'iq-7': 'iq-7-b',
      },
      eceProfile,
      generateLocalCareerPaths(eceProfile),
    );
    expect(eceResult.topPath.pathId.startsWith('ece-')).toBe(true);

    const eeeProfile = buildProfile(
      'B.Tech 3rd Year',
      'Electrical & Electronics Engineering (EEE)',
    );
    const eeeResult = scoreInterestQuiz(
      {
        'iq-1': 'iq-1-b',
        'iq-2': 'iq-2-b',
        'iq-4': 'iq-4-b',
        'iq-5': 'iq-5-b',
      },
      eeeProfile,
      generateLocalCareerPaths(eeeProfile),
    );
    expect(eeeResult.topPath.pathId.startsWith('eee-')).toBe(true);

    const meProfile = buildProfile(
      'B.Tech 2nd Year',
      'Mechanical Engineering (ME)',
    );
    const meResult = scoreInterestQuiz(
      {
        'iq-1': 'iq-1-c',
        'iq-2': 'iq-2-c',
        'iq-4': 'iq-4-c',
        'iq-7': 'iq-7-b',
      },
      meProfile,
      generateLocalCareerPaths(meProfile),
    );
    expect(meResult.topPath.pathId.startsWith('me-')).toBe(true);

    const ceProfile = buildProfile('B.Tech 2nd Year', 'Civil Engineering (CE)');
    const ceResult = scoreInterestQuiz(
      {
        'iq-1': 'iq-1-c',
        'iq-2': 'iq-2-c',
        'iq-4': 'iq-4-c',
        'iq-5': 'iq-5-b',
      },
      ceProfile,
      generateLocalCareerPaths(ceProfile),
    );
    expect(ceResult.topPath.pathId.startsWith('ce-')).toBe(true);
  });

  it('handles edge cases: empty answers and empty candidate paths cleanly', () => {
    const blankCse = buildProfile(
      'B.Tech 1st Year',
      'Computer Science & Engineering (CSE / AI & DS)',
    );
    const paths = generateLocalCareerPaths(blankCse);

    const emptyAnswerRes = scoreInterestQuiz({}, blankCse, paths);
    expect(emptyAnswerRes.topPath.pathId).toBeTruthy();
    expect(emptyAnswerRes.recommendedPace).toBe(blankCse.riskPreference);
    expect(emptyAnswerRes.recommendedInterests.length).toBeGreaterThan(0);

    const emptyPathsRes = scoreInterestQuiz({ 'iq-1': 'iq-1-a' }, blankCse, []);
    expect(emptyPathsRes.rankedPaths).toEqual([]);
    expect(emptyPathsRes.topPath.title).toBe('Recommended Path');
    expect(emptyPathsRes.topPath.quizScorePercent).toBe(88);
  });
});

