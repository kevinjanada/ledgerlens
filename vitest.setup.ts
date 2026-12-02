import '@testing-library/jest-dom/vitest'; // adds toBeInTheDocument(), etc.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library only auto-unmounts when Vitest globals are on; they're off here,
// so without this every render() piles up in the same document.
afterEach(() => cleanup());
