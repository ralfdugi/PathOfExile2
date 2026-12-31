import sorceressPortrait from '../assets/images/poe2_cls_sorceress_1798704025263.jpg';
import witchPortrait from '../assets/images/poe2_cls_witch_1798704023726.jpg';
import warriorPortrait from '../assets/images/poe2_cls_warrior_1798704024034.jpg';
import rangerPortrait from '../assets/images/poe2_cls_ranger_1798704024279.jpg';
import huntressPortrait from '../assets/images/poe2_cls_huntress_1798704075452.jpg';
import mercenaryPortrait from '../assets/images/poe2_cls_mercenary_1798704044656.jpg';
import duelistPortrait from '../assets/images/poe2_cls_duelist_1798704074260.jpg';
import monkPortrait from '../assets/images/poe2_cls_monk_1798704025076.jpg';
import shadowPortrait from '../assets/images/poe2_cls_shadow_1798704077148.jpg';
import druidPortrait from '../assets/images/poe2_cls_druid_1798704075963.jpg';
import marauderPortrait from '../assets/images/poe2_cls_marauder_1798704076871.jpg';
import templarPortrait from '../assets/images/poe2_cls_templar_1798704074993.jpg';

export const CLASS_PORTRAITS: Record<string, string> = {
  sorceress: sorceressPortrait,
  witch: witchPortrait,
  warrior: warriorPortrait,
  ranger: rangerPortrait,
  huntress: huntressPortrait,
  mercenary: mercenaryPortrait,
  duelist: duelistPortrait,
  monk: monkPortrait,
  shadow: shadowPortrait,
  druid: druidPortrait,
  marauder: marauderPortrait,
  templar: templarPortrait,
};

export function getClassPortrait(classId: string): string {
  return CLASS_PORTRAITS[classId] ?? sorceressPortrait;
}
