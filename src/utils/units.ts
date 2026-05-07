import type { UnitSystem } from '../services/preferences';

const KG_TO_LB = 2.2046226218;
const CM_PER_IN = 2.54;

export function kgToLb(kg: number) {
  return kg * KG_TO_LB;
}

export function lbToKg(lb: number) {
  return lb / KG_TO_LB;
}

export function cmToIn(cm: number) {
  return cm / CM_PER_IN;
}

export function inToCm(inches: number) {
  return inches * CM_PER_IN;
}

export function formatWeight(valueKg: number, units: UnitSystem) {
  if (units === 'imperial') {
    const lb = kgToLb(valueKg);
    return `${Math.round(lb)}lb`;
  }
  return `${Math.round(valueKg)}kg`;
}

export function formatLength(valueCm: number, units: UnitSystem) {
  if (units === 'imperial') {
    const inches = cmToIn(valueCm);
    return `${Math.round(inches)}in`;
  }
  return `${Math.round(valueCm)}cm`;
}

export function weightPlaceholder(units: UnitSystem) {
  return units === 'imperial' ? 'LB' : 'KG';
}

export function weightDisplayFromKg(valueKg: number, units: UnitSystem) {
  if (units === 'imperial') return kgToLb(valueKg);
  return valueKg;
}

export function weightKgFromDisplay(value: number, units: UnitSystem) {
  if (units === 'imperial') return lbToKg(value);
  return value;
}

export function lengthDisplayFromCm(valueCm: number, units: UnitSystem) {
  if (units === 'imperial') return cmToIn(valueCm);
  return valueCm;
}

export function lengthCmFromDisplay(value: number, units: UnitSystem) {
  if (units === 'imperial') return inToCm(value);
  return value;
}

export function unitSuffixWeight(units: UnitSystem) {
  return units === 'imperial' ? 'lb' : 'kg';
}

export function unitSuffixLength(units: UnitSystem) {
  return units === 'imperial' ? 'in' : 'cm';
}
