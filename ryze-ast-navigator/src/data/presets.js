export const presets = [
  {
    id: 'js-function',
    name: 'JavaScript function',
    mode: 'code',
    source: 'function square(value) {\n  return value * value\n}',
  },
  {
    id: 'js-array',
    name: 'Array transformation',
    mode: 'code',
    source: 'const doubled = numbers.map((number) => number * 2)',
  },
  {
    id: 'quadratic',
    name: 'Quadratic formula',
    mode: 'math',
    source: '(-b + sqrt(b^2 - 4 * a * c)) / (2 * a)',
  },
  {
    id: 'pythagorean',
    name: 'Pythagorean theorem',
    mode: 'math',
    source: 'a^2 + b^2 = c^2',
  },
]
