import { Fredoka, Libre_Caslon_Text } from 'next/font/google';

/**
 * Pack-lettering faces for themed PDPs only. Brand type stays Archivo +
 * Montserrat everywhere else.
 */

// Dark Desire's name is set in a bookish serif on the box.
export const caslon = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
});

// Bubblebae's puffy, rounded lettering.
export const fredoka = Fredoka({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
});
