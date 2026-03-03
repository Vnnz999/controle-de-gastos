import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import Mobile from './mobile';
// Importe os estilos globais se houver (opcional)
import './App.css'; 

function App() {
  // Estado que guarda se a tela é de celular ou não. 
  // 768px é o padrão de mercado para identificar tablets/smartphones.
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    // Função que checa o tamanho da tela
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Adiciona um "espião" (Event Listener) que roda a função sempre que a janela mudar de tamanho
    window.addEventListener('resize', handleResize);

    // Limpeza de segurança: remove o espião se o componente for fechado para não pesar a memória
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []); // O array vazio [] garante que o espião seja criado apenas uma vez ao carregar o site

  return (
    <div className="App">
      {/* Aqui acontece a mágica: Se isMobile for verdadeiro, carrega o <Mobile />. Senão, carrega o <Dashboard /> */}
      {isMobile ? <Mobile /> : <Dashboard />}
    </div>
  );
}

export default App;