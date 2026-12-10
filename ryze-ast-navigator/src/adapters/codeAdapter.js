import { parse } from '@babel/parser'
import { indexTree } from './treeIndexer.js'

export function parseCode(source) {
  const ast = parse(source, {
    sourceType: 'unambiguous',
    plugins: ['jsx'],
  })

  return {
    items: indexTree(ast.program, source),
    error: '',
  }
}
