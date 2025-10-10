'use client';

import { motion } from 'framer-motion';

interface AnimatedHamburgerIconProps {
  open: boolean;
  color?: string;
  strokeWidth?: number;
  width?: number;
  height?: number;
}

const lineVariants = {
  closed: {
    rotate: 0,
    y: 0,
    x: 0,
    opacity: 1
  },
  open: {},
};

export function AnimatedHamburgerIcon({
  open,
  color = 'currentColor',
  strokeWidth = 2,
  width = 24,
  height = 24,
}: AnimatedHamburgerIconProps) {
  const top = { ...lineVariants, open: { rotate: 45, y: height / 4, x: 0 } };
  const middle = { ...lineVariants, open: { opacity: 0 } };
  const bottom = { ...lineVariants, open: { rotate: -45, y: -(height / 4), x: 0 } };

  return (
    <motion.svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      animate={open ? 'open' : 'closed'}
      initial={false}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <motion.line
        x1="0"
        y1={height / 4}
        x2={width}
        y2={height / 4}
        stroke={color}
        strokeWidth={strokeWidth}
        variants={top}
        strokeLinecap="round"
      />
      <motion.line
        x1="0"
        y1={height / 2}
        x2={width}
        y2={height / 2}
        stroke={color}
        strokeWidth={strokeWidth}
        variants={middle}
        strokeLinecap="round"
      />
      <motion.line
        x1="0"
        y1={height * 0.75}
        x2={width}
        y2={height * 0.75}
        stroke={color}
        strokeWidth={strokeWidth}
        variants={bottom}
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
