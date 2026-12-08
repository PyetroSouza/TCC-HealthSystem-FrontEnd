export function formatarDataHora(objetoData) {
    if (!(objetoData instanceof Date)) return { data: '', hora: '' };
  
    const dataParte = objetoData.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
    });
  
    const diaSemana = objetoData.toLocaleDateString('pt-BR', { 
      weekday: 'long' 
    });
  
    const diaSemanaFormatado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);
  
    const horaFormatada = objetoData.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  
    return {
      data: `${dataParte}, ${diaSemanaFormatado}`,
      hora: horaFormatada,
    };
  }
  