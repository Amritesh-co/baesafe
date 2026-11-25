'use client';

import { MotionConfig } from 'motion/react';

/**
 * Every Motion animation follows the visitor's reduced-motion setting:
 * movement is dropped and only opacity fades remain.
 */
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
