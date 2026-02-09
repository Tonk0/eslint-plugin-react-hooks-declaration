import { RuleTester } from '@typescript-eslint/rule-tester';
import rule from '../../src/rules/prefer-function-declaration-for-hooks';
import { afterAll, describe, it } from 'vitest';
RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;


const ruleTester = new RuleTester();

ruleTester!.run("prefer-function-declaration-for-hooks", rule, {
  valid: [
    // Function declaration с типами — ок
    {
      code: `function useMyHook(value: number): string { return String(value); }`,
    },
    // Дженерики в function declaration — ок
    {
      code: `function useGeneric<T>(value: T): T { return value; }`,
    },
  ],
  invalid: [
    // С TypeScript типами параметров и return type
    {
      code: `const useMyHook = (value: number): string => { return String(value); };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `function useMyHook(value: number): string { return String(value); }`,
    },
    // С дженериками
    {
      code: `const useGeneric = <T>(value: T): T => { return value; };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `function useGeneric<T>(value: T): T { return value; }`,
    },
    // Сложные типы
    {
      code: `const useComplex = <T extends object, K extends keyof T>(obj: T, key: K): T[K] => { return obj[key]; };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `function useComplex<T extends object, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }`,
    },
  ],
});