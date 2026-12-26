const cardColors = ["#d9e3ce", "#e9dccc", "#ece2bd", "#d7e3df", "#cfdcc7", "#e4dfd1"];

export function cardColor(index: number) {
  return cardColors[index] ?? `hsl(${38 + ((index - cardColors.length) * 47.3) % 90} 24% ${86 + (index - cardColors.length) % 3}%)`;
}
