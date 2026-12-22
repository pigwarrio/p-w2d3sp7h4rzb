// Line icons, 24 x 24.
const P = {
  physique: 'M9 4h6M8 5L4 8l1.500 5L8 12l1 8h6l1-8 2.500 1L20 8l-4-3M12 8v8M9.500 12h5',
  breakfast: 'M4 10h12v4a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 11h2a2.5 2.5 0 010 5h-2M8 4v2.5M12 4v2.5', school: 'M7 8h10a2 2 0 012 2v9H5v-9a2 2 0 012-2zM9 8V6a3 3 0 016 0v2M5 14h14M11 14v2h2v-2', lunch: 'M3 11h18a9 9 0 01-6 8H9a9 9 0 01-6-8zM8 7c0-1.5 1.5-1.5 1.5-3M13 7c0-1.5 1.5-1.5 1.5-3', snack: 'M7 8h10l-1.3 12H8.3zM6 8h12M12 8l2-5h2', dinner: 'M7 3v7a2 2 0 002-2V3M5 3v5a2 2 0 002 2v11M17 3c-2 2-2.5 7 0 9v9', evening: 'M19 14.5A7.5 7.5 0 119.5 5a6 6 0 009.5 9.5z',
  plan: 'M9 5h11M9 12h11M9 19h11M4 5h.01M4 12h.01M4 19h.01', library: 'M4 5h6v15H4zM10 5h4v15h-4zM15 6l3.5-1L22 19l-3.5 1z', recovery: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.5 4.2 4.2 0 0119.5 10c0 5.400-7.500 10-7.500 10z', groceries: 'M4 8h16l-1.500 11h-13zM8 8l3-5M16 8l-3-5M9 12v3M15 12v3', routine: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z', reminders: 'M6 16V11a6 6 0 0112 0v5l1.500 2h-15zM10 21h4', suggestions: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900V15h7v-1.100A6 6 0 0012 3z', settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', about: 'M12 11v6M12 7.500h.01M12 3a9 9 0 100 18 9 9 0 000-18z', check: 'M5 12.500l4.500 4.500L19 7.500', chevron: 'M9 5l7 7-7 7'
};
export const icon = n => P[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>` : '';
