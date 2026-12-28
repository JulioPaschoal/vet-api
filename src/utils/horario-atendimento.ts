const timeZone = 'America/Sao_Paulo';

function dentroDoHorario(data: Date) {
  // dia da semana na clínica: 'Mon', 'Tue', ... 'Sat', 'Sun'
  const dia = data.toLocaleString('en-US', { timeZone, weekday: 'short' });

  // hora na clínica, de 0 a 23 (vem como texto, o Number converte)
  const hora = Number(
    data.toLocaleString('en-US', {
      timeZone,
      hour: 'numeric',
      hourCycle: 'h23',
    }),
  );
  // verdadeiro se NÃO for sábado E NÃO for domingo
  const diaUtil = dia !== 'Sat' && dia !== 'Sun';
  const horaValida = hora >= 8 && hora < 18;

  return diaUtil && horaValida;
}

export { dentroDoHorario };
