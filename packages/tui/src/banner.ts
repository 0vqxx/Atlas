import chalk from 'chalk';
import { theme } from './theme.js';

export function renderBanner(): string {
  const accent = chalk.hex(theme.colors.accent);
  const text = chalk.hex(theme.colors.text);
  const muted = chalk.hex(theme.colors.muted);

  const logo = `
    ${accent('╔═══╗')}
   ${accent('╔╝   ╚╗')}
  ${accent('╔╝  ▲  ╚╗')}
 ${accent('╔╝  ╱ ╲  ╚╗')}
${accent('╔╝  ╱   ╲  ╚╗')}
${accent('╚══╱─────╲══╝')}
  `;

  return `
${logo}
    ${text.bold('ATLAS')}
  ${muted(theme.brand.tagline)}
  `;
}
