import { RuleTester } from '@typescript-eslint/rule-tester';
import rule from '../../src/rules/prefer-function-declaration-for-hooks';
import { afterAll, describe, it } from 'vitest';
RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;


const ruleTester = new RuleTester();

ruleTester.run("prefer-function-declaration-for-hooks", rule, {
  // =====================
  // ВАЛИДНЫЕ СЛУЧАИ
  // =====================
  valid: [
    // Уже function declaration — всё ок
    {
      code: `function useMyHook() { return useState(0); }`,
    },
    // Обычная стрелочная функция, НЕ хук — игнорируем
    {
      code: `const myFunction = () => {};`,
    },
    // Имя начинается с "use", но следующий символ — строчная буква (не хук)
    {
      code: `const useful = () => {};`,
    },
    {
      code: `const user = () => {};`,
    },
    // Обычная переменная с именем хука, но не функция
    {
      code: `const useValue = 42;`,
    },
    {
      code: `const useConfig = { key: "value" };`,
    },
    // Function declaration с export
    {
      code: `export function useMyHook() { return useState(0); }`,
    },
    // Не хук — function expression допустима
    {
      code: `const helper = function() { return 1; };`,
    },
    // Хук определён как function declaration внутри другой функции
    {
      code: `
        function Component() {
          function useLocalHook() {
            return useState(0);
          }
          return useLocalHook();
        }
      `,
    },
  ],

  // =====================
  // НЕВАЛИДНЫЕ СЛУЧАИ
  // =====================
  invalid: [
    // Стрелочная функция с блочным телом
    {
      code: `const useMyHook = () => { return useState(0); };`,
      errors: [
        {
          messageId: "preferFunctionDeclaration",
          data: {
            name: "useMyHook",
            expressionType: "an arrow function",
          },
        },
      ],
      output: `function useMyHook() { return useState(0); }`,
    },

    // Стрелочная функция с expression body
    {
      code: `const useCounter = () => useState(0);`,
      errors: [
        {
          messageId: "preferFunctionDeclaration",
        },
      ],
      output: `function useCounter() { return useState(0); }`,
    },

    // Function expression
    {
      code: `const useMyHook = function() { return useState(0); };`,
      errors: [
        {
          messageId: "preferFunctionDeclaration",
          data: {
            name: "useMyHook",
            expressionType: "a function expression",
          },
        },
      ],
      output: `function useMyHook() { return useState(0); }`,
    },

    // С параметрами
    {
      code: `const useMyHook = (initialValue, options) => { return useState(initialValue); };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `function useMyHook(initialValue, options) { return useState(initialValue); }`,
    },

    // Async стрелочная функция
    {
      code: `const useAsyncData = async () => { const data = await fetch("/api"); return data; };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `async function useAsyncData() { const data = await fetch("/api"); return data; }`,
    },

    // let вместо const
    {
      code: `let useMyHook = () => { return 1; };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `function useMyHook() { return 1; }`,
    },

    // Хук с числом после "use"
    {
      code: `const use42 = () => { return null; };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `function use42() { return null; }`,
    },

    // Export named
    {
      code: `export const useMyHook = () => { return useState(0); };`,
      errors: [{ messageId: "preferFunctionDeclaration" }],
      output: `export function useMyHook() { return useState(0); }`,
    },
  ],
});