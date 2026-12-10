export const presets = [
  {
    id: 'discount-check',
    title: 'The impossible discount',
    name: 'The impossible discount',
    description:
      'A discount check has a subtle condition bug: the age cannot be under 18 and over 65 at the same time.',
    mode: 'code',
    source: `function getDiscount(age, isMember) {
  if (age < 18 && age > 65) {
    return 0.2
  }
  if (isMember && age >= 18) {
    return 0.1
  }
  return 0
}`,
  },
  {
    id: 'shipping-cost',
    title: 'Nested shipping rules',
    name: 'Nested shipping rules',
    description:
      'Follow a cart through a loop and nested conditions to see how its shipping fee is calculated.',
    mode: 'code',
    source: `function calculateShipping(items, isMember) {
  let totalWeight = 0
  for (const item of items) {
    totalWeight += item.weight
  }
  if (totalWeight > 10) {
    if (isMember) {
      return 0
    }
    return 12
  }
  if (isMember) {
    return 0
  }
  return 5
}`,
  },
  {
    id: 'right-triangle',
    title: 'Right-triangle distance',
    name: 'Right-triangle distance',
    description:
      'A structured Pythagorean expression combines squares, addition, and a square root.',
    mode: 'math',
    source: 'sqrt(horizontal^2 + vertical^2)',
  },
  {
    id: 'quadratic',
    title: 'Quadratic formula',
    name: 'Quadratic formula',
    description:
      'Explore the operations and function calls inside the positive-root form of the quadratic formula.',
    mode: 'math',
    source: '(-b + sqrt(b^2 - 4 * a * c)) / (2 * a)',
  },
]
