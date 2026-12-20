import { CLASSES } from '../domain/index.js';
import { CLASS_INFO } from './classInfo.js';

const KNOWN = new Set(Object.values(CLASSES));
const BUILT_IN_STATICS = new Set(['length', 'name', 'prototype']);

// [Class, Parent, Grandparent, ...] limited to the garage classes.
export function classChain(cls) {
  const chain = [];
  let current = cls;
  while (KNOWN.has(current)) {
    chain.push(current);
    current = Object.getPrototypeOf(current); // a subclass's prototype is its parent class
  }
  return chain;
}

// The parent class inside the garage, or null.
export function parentOf(cls) {
  const parent = Object.getPrototypeOf(cls);
  return KNOWN.has(parent) ? parent : null;
}

// First class in the chain that defines "name" itself: this is the method lookup.
export function findOwner(cls, name) {
  return classChain(cls).find((c) => Object.hasOwn(c.prototype, name)) ?? null;
}

// A class body only contains "constructor(" when it declares its own constructor.
export function hasOwnConstructor(cls) {
  return /\bconstructor\s*\(/.test(Function.prototype.toString.call(cls));
}

export function staticNames(cls) {
  return Object.getOwnPropertyNames(cls).filter((name) => !BUILT_IN_STATICS.has(name));
}

// Members of one class for the UML box: fields from CLASS_INFO, methods by reflection.
export function membersOf(cls) {
  const info = CLASS_INFO[cls.name] ?? {};
  const fields = [
    ...(info.fields ?? []).map((name) => ({ key: name, text: `+ ${name}` })),
    ...(info.privates ?? []).map((p) => ({ key: p.name, text: `- ${p.name}`, private: true })),
    ...(info.refs ?? []).map((r) => ({ key: r.name, text: `- ${r.name}: ${r.type}`, private: true })),
    ...staticNames(cls).map((name) => ({ key: `static:${name}`, text: `+ static ${name}`, static: name })),
  ];

  const methods = [];
  if (hasOwnConstructor(cls)) methods.push({ key: 'constructor', text: '+ constructor()' });
  for (const name of Object.getOwnPropertyNames(cls.prototype)) {
    if (name === 'constructor') continue;
    const descriptor = Object.getOwnPropertyDescriptor(cls.prototype, name);
    const isAbstract = info.abstractMethods?.includes(name) ?? false;
    const text = descriptor.get ? `+ get ${name}` : `+ ${name}()${isAbstract ? ' {abstract}' : ''}`;
    methods.push({ key: name, text, abstract: isAbstract });
  }

  return { fields, methods };
}

// Every public method an object of this class can call (own and inherited), no getters.
export function callableMethods(cls) {
  const names = [];
  for (const c of classChain(cls)) {
    for (const name of Object.getOwnPropertyNames(c.prototype)) {
      const descriptor = Object.getOwnPropertyDescriptor(c.prototype, name);
      if (name === 'constructor' || descriptor.get || names.includes(name)) continue;
      names.push(name);
    }
  }
  return names;
}