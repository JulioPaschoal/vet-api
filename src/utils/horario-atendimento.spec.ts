import { describe, expect, it } from 'vitest';

import { dentroDoHorario } from '@/utils/horario-atendimento';

describe('dentroDoHorario', () => {
  it('deve aceitar terça às 10h', () => {
    const data = new Date('2027-01-05T10:00:00-03:00');

    expect(dentroDoHorario(data)).toBe(true);
  });

  it('deve recusar sábado', () => {
    const data = new Date('2027-01-09T10:00:00-03:00');

    expect(dentroDoHorario(data)).toBe(false);
  });

  it('deve aceitar às 8h em ponto', () => {
    const data = new Date('2027-01-05T08:00:00-03:00');

    expect(dentroDoHorario(data)).toBe(true);
  });

  it('deve recusar às 7h59', () => {
    const data = new Date('2027-01-05T07:59:00-03:00');

    expect(dentroDoHorario(data)).toBe(false);
  });

  it('deve aceitar às 17h30', () => {
    const data = new Date('2027-01-05T17:30:00-03:00');

    expect(dentroDoHorario(data)).toBe(true);
  });

  it('deve recusar às 17h31', () => {
    const data = new Date('2027-01-05T17:31:00-03:00');

    expect(dentroDoHorario(data)).toBe(false);
  });
});
