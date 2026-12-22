import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {microLessons,microStreamCourses,parseLearningMaterial,streamInventory} from './index';
import runtimePack from './content/probability-playground.json';

describe('probability course delivery',()=>{
  it('delivers the authored pack unchanged with one complementary feed card per objective',()=>{
    const pack=JSON.parse(readFileSync(new URL('../../../content-studio/runs/probability-playground-v1/pack.json',import.meta.url),'utf8'));
    expect(runtimePack).toEqual(pack);
    const lessons=microLessons.filter(l=>l.course?.id==='make-sense-of-chance');
    expect(lessons).toEqual(parseLearningMaterial(JSON.stringify(pack)));
    const course=microStreamCourses(lessons)[0];
    const cards=streamInventory([course],course.id);
    expect(cards.map(c=>c.format)).toEqual(['challenge','story','slides','slides']);
    expect(cards.map(c=>c.lesson.art)).toEqual(['chance-table','draw-and-return','draw-and-return','sample-notebook']);
    expect(cards.map(c=>c.lesson.course!.position)).toEqual([1,2,3,4]);
    expect(new Set(microLessons.map(l=>l.id)).size).toBe(microLessons.length);
    for(const card of cards){
      expect(card.lesson.explainer!.question.length).toBeGreaterThan(10);
      expect(card.lesson.explainer!.answer).toBe(card.lesson.takeaway);
      expect(card.lesson.slides.at(-1)!.body).toContain(card.lesson.takeaway);
    }
  });
  it('keeps the streak misconception branch and its explanatory route',()=>{
    const lesson=microLessons.find(l=>l.id==='probability-independent-draws')!;
    const story=lesson.presentation!.story!;
    const checkpoint=story.scenes.find(s=>s.kind==='checkpoint')!;
    if(checkpoint.kind!=='checkpoint') throw Error('Missing checkpoint');
    const wrong=checkpoint.options.filter(o=>!o.correct);
    expect(wrong).toHaveLength(2);
    for(const answer of wrong){
      const repair=story.scenes.find(s=>s.id===answer.next)!;
      expect(repair.kind).toBe('explain');
      if(repair.kind!=='explain') throw Error('Expected an explanatory repair scene');
      expect(answer.feedback.length).toBeGreaterThan(60);
      expect(repair.next).toBe('finish-streak');
    }
  });
});
