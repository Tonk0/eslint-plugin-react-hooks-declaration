import {AST_NODE_TYPES, ESLintUtils} from '@typescript-eslint/utils'

const createRule = ESLintUtils.RuleCreator.withoutDocs;

function isHookName(name: string): boolean {
  return /^use[A-Z0-9]/.test(name);
}

const rules = createRule({
  meta: {
    schema: [],
    fixable: 'code',
    type: 'suggestion',
    docs: {
      description: 'Заставляет использовать function declaration для кастомных React Hooks'
    },
    messages: {
      preferFunctionDeclaration: "Хук '{{ name }}' должен быть объявлен с помощью function declaration"
    }
  },
  create(context) {
    const sourceCode = context.sourceCode;
    return {
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') {
          return;
        }
        const variableName = node.id.name;
        if (!isHookName(variableName)) {
          return;
        }
        if (node.init?.type === 'ArrowFunctionExpression' || node.init?.type === 'FunctionExpression') {
          const funcNode = node.init;
          context.report({
            node: node.id,
            messageId: 'preferFunctionDeclaration',
            data: {
              name: variableName,
            },
            fix(fixer) {
              if (node.id.typeAnnotation) { // Обработка случая: const useHook: MyType =
                return null;
              }

              const varDeclaration = node.parent;
              if (varDeclaration.type !== AST_NODE_TYPES.VariableDeclaration) return null;

              if (varDeclaration.declarations.length > 1) { // Обработка случая: const useHook = () => {}, foo = 'bar'
                return null;
              }

              const asyncPart = funcNode.async ? 'async ' : '';
              
              let typeParams = '';
              if (funcNode.typeParameters) {
                typeParams = sourceCode.getText(funcNode.typeParameters);
              }
              const params = funcNode.params.map(param => sourceCode.getText(param));
              const paramsPart = `(${params.join(', ')})`;

              let returnType = ''
              if (funcNode.returnType) {
                returnType = sourceCode.getText(funcNode.returnType);
              }

              let bodyPart = ''
              if (funcNode.body.type === AST_NODE_TYPES.BlockStatement) {
                bodyPart = sourceCode.getText(funcNode.body)
              } else {
                bodyPart = `{ return ${sourceCode.getText(funcNode.body)}; }`
              }

              const finalCode = `${asyncPart}function ${variableName}${typeParams}${paramsPart}${returnType} ${bodyPart}`;
              return fixer.replaceText(varDeclaration, finalCode);
            }
          })
        }
      }
    }
  }
})

export default rules;