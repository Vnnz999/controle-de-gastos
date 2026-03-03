import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area
} from 'recharts';
import './Mobile.css'; 

const Mobile = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const getCurrentMonth = () => new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [transactionMonth, setTransactionMonth] = useState(getCurrentMonth());
  const [historyData, setHistoryData] = useState([]);

  // --- STATES DA META (COFRINHO) ---
  const [goalName, setGoalName] = useState('Carregando...');
  const [goalTarget, setGoalTarget] = useState(0); 
  const [goalCurrent, setGoalCurrent] = useState(0); 

  const [transactions, setTransactions] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('saida');
  const [image, setImage] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState('');

  const [presets, setPresets] = useState([
    { id: 1, description: 'Gasolina da FZ15', amount: 50, type: 'saida', image: 'https://cdn-icons-png.flaticon.com/512/4433/4433058.png' },
    { id: 2, description: 'Cartão Final 1752', amount: '', type: 'saida', image: 'http://googleusercontent.com/image_collection/image_retrieval/12005131457011508811' },
    { id: 3, description: 'Salário Dev Jr', amount: 3500, type: 'entrada', image: 'https://cdn-icons-png.flaticon.com/512/3135/3135679.png' },
    { id: 4, description: 'Faculdade', amount: 850, type: 'saida', image: 'https://cdn-icons-png.flaticon.com/512/2231/2231662.png' }
  ]);
  
  const [newPresetDesc, setNewPresetDesc] = useState('');
  const [newPresetAmount, setNewPresetAmount] = useState('');
  const [newPresetType, setNewPresetType] = useState('saida');
  const [newPresetImage, setNewPresetImage] = useState('');

  const API_URL = 'http://localhost:5000/api/transacoes';
  const HISTORY_URL = 'http://localhost:5000/api/historico';
  const META_URL = 'http://localhost:5000/api/meta'; // Rota do Cofrinho

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    setTransactionMonth(selectedMonth);
    fetchTransactions();
  }, [selectedMonth]);

  useEffect(() => {
    if (currentView === 'history') fetchHistory();
  }, [currentView]);

  // NOVO: Puxa a meta do banco ao carregar o app pela primeira vez
  useEffect(() => {
    fetchMeta();
  }, []);

  const fetchMeta = async () => {
    try {
      const response = await axios.get(META_URL);
      setGoalName(response.data.nome);
      setGoalTarget(response.data.alvo);
      setGoalCurrent(response.data.atual);
    } catch (error) { console.error("Erro ao buscar meta:", error); }
  };

  const handleUpdateMeta = async () => {
    try {
      await axios.post(META_URL, {
        nome: goalName,
        alvo: goalTarget,
        atual: goalCurrent
      });
      alert("Meta salva com sucesso! 🚀");
    } catch (error) { console.error("Erro ao salvar meta:", error); }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`${API_URL}?month=${selectedMonth}`);
      setTransactions(response.data);
    } catch (error) { console.error(error); }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(HISTORY_URL);
      setHistoryData(response.data);
    } catch (error) { console.error(error); }
  }

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!description || !amount || !transactionMonth) return;

    const newTransaction = { description, amount: parseFloat(amount), type, data: transactionMonth, image: image };

    try {
      await axios.post(API_URL, newTransaction);
      fetchTransactions(); 
      setDescription(''); setAmount(''); setImage(''); setSelectedPresetId(''); 
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Excluir registro?")) {
      await axios.delete(`${API_URL}/${id}`);
      fetchTransactions();
    }
  };

  const handleApplyPreset = (e) => {
    const presetId = e.target.value;
    setSelectedPresetId(presetId);
    const selected = presets.find(p => p.id === parseInt(presetId));
    if (selected) {
      setDescription(selected.description);
      if (selected.amount) setAmount(selected.amount);
      setType(selected.type);
      setImage(selected.image || '');
    }
  };

  const handleAddPreset = (e) => {
    e.preventDefault();
    if (!newPresetDesc) return;
    const newPreset = { id: Date.now(), description: newPresetDesc, amount: newPresetAmount ? parseFloat(newPresetAmount) : '', type: newPresetType, image: newPresetImage };
    setPresets([...presets, newPreset]);
    setNewPresetDesc(''); setNewPresetAmount(''); setNewPresetType('saida'); setNewPresetImage('');
  };

  const handleDeletePreset = (id) => {
    if(window.confirm("Excluir preset?")) setPresets(presets.filter(p => p.id !== id));
  };

  const handleLogout = () => alert("Sessão encerrada!");
  const handleSupport = () => window.location.href = "mailto:suporte@seusistema.com";

  const totalEntradas = transactions.filter(t => t.type === 'entrada').reduce((acc, curr) => acc + curr.amount, 0);
  const totalSaidas = transactions.filter(t => t.type === 'saida').reduce((acc, curr) => acc + curr.amount, 0);
  const saldo = totalEntradas - totalSaidas;

  const pieData = [{ name: 'Entradas', value: totalEntradas }, { name: 'Saídas', value: totalSaidas }];
  const barData = [{ name: 'Resumo', Entradas: totalEntradas, Saídas: totalSaidas }];
  const COLORS = ['#10B981', '#EF4444'];
  
  // Cálculo da porcentagem da meta
  const goalPercentage = goalTarget > 0 ? Math.min(100, Math.round((goalCurrent / goalTarget) * 100)) : 0;

  const renderDashboard = () => (
    <div className="mobile-view">
      
      {/* NOVO CABEÇALHO MOBILE */}
      <header className="mobile-header" style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '1.5rem', alignItems: 'stretch' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" 
              alt="Avatar" 
              style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid #3b82f6', padding: '2px', backgroundColor: 'var(--bg-panel)' }} 
            />
            <div>
              <h1 style={{ fontSize: '1.2rem', margin: '0 0 2px 0' }}>Olá, Vinícius!👋</h1>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                Eng. Software Jr. • {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
              </p>
            </div>
          </div>
          <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="mobile-input" style={{ width: 'auto', padding: '0.5rem', fontSize: '0.65rem', fontWeight: 'bold'  }} />
        </div>

        <div style={{ backgroundColor: 'var(--bg-panel)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '500' }}>Meta: {goalName}</span>
            <span style={{ fontSize: '0.85rem', color: '#10B981', fontWeight: 'bold' }}>{goalPercentage}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${goalPercentage}%`, height: '100%', backgroundColor: '#10B981', borderRadius: '10px', transition: 'width 0.5s ease' }}></div>
          </div>
        </div>

      </header>

      <section className="mobile-cards-scroll">
        <div className="m-card"><h3>Entradas</h3><p className="text-green">R$ {totalEntradas.toFixed(2)}</p></div>
        <div className="m-card"><h3>Saídas</h3><p className="text-red">R$ {totalSaidas.toFixed(2)}</p></div>
        <div className="m-card"><h3>Saldo</h3><p className={saldo >= 0 ? 'text-green' : 'text-red'}>R$ {saldo.toFixed(2)}</p></div>
      </section>

      <div className="m-panel">
        <h2>Novo Gasto</h2>
        <form onSubmit={handleAddTransaction} className="mobile-form">
          <select value={selectedPresetId} onChange={handleApplyPreset} className="mobile-input preset-select">
            <option value="" disabled>⚡ Usar Preset...</option>
            {presets.map(p => <option key={p.id} value={p.id}>{p.description}</option>)}
          </select>
          {image && <img src={image} alt="icon" className="mobile-preview-icon" />}
          
          <input type="text" placeholder="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} className="mobile-input" />
          
          <div className="m-input-row">
            <input type="number" step="0.01" placeholder="R$" value={amount} onChange={(e) => setAmount(e.target.value)} className="mobile-input flex-1" />
            <select value={type} onChange={(e) => setType(e.target.value)} className="mobile-input flex-1">
              <option value="saida">Saída</option>
              <option value="entrada">Entrada</option>
            </select>
          </div>
          <button type="submit" className="m-btn-submit">Registrar</button>
        </form>
      </div>

      <div className="m-panel list-panel">
        <h2>Mês: {selectedMonth.split('-').reverse().join('/')}</h2>
        {transactions.length === 0 ? <p className="empty-state">Vazio.</p> : (
          <ul className="m-transaction-list">
            {transactions.map(t => (
              <li key={t.id} className="m-transaction-item">
                <div className="m-item-left">
                  {t.image ? <img src={t.image} alt="icon" className="m-item-icon" /> : <div className="m-item-icon-placeholder">💰</div>}
                  <span className="m-item-desc">{t.description}</span>
                </div>
                <div className="m-item-right">
                  <span className={`m-item-amount ${t.type === 'entrada' ? 'text-green' : 'text-red'}`}>
                    {t.type === 'entrada' ? '+' : '-'} R$ {t.amount.toFixed(2)}
                  </span>
                  <button onClick={() => handleDelete(t.id)} className="m-btn-delete">✕</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="m-panel">
        <h2>Comparativo</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={barData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
            <XAxis dataKey="name" stroke="var(--text-main)" fontSize={12} />
            <YAxis stroke="var(--text-main)" fontSize={12} />
            <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} contentStyle={{ backgroundColor: 'var(--bg-panel)', color: 'var(--text-main)' }} />
            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }} />
            <Bar dataKey="Entradas" fill="#10B981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Saídas" fill="#EF4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="mobile-view">
      <header className="mobile-header"><h1>Histórico</h1></header>
      
      <div className="m-panel">
        <h2>Evolução</h2>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={[...historyData].reverse()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="mes" stroke="var(--text-main)" fontSize={12} />
            <YAxis stroke="var(--text-main)" fontSize={12} />
            <Area type="monotone" dataKey="saldo" stroke="#3b82f6" fillOpacity={0.3} fill="#3b82f6" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="m-panel p-0">
        <table className="m-table">
          <thead><tr><th>Mês</th><th>Saldo</th></tr></thead>
          <tbody>
            {historyData.map((mes, index) => (
              <tr key={index}>
                <td>{mes.mes}</td>
                <td style={{ color: mes.saldo >= 0 ? '#10B981' : '#EF4444', fontWeight: 'bold' }}>R$ {mes.saldo.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPresets = () => (
    <div className="mobile-view">
      <header className="mobile-header"><h1>Presets</h1></header>
      <div className="m-panel">
        <form onSubmit={handleAddPreset} className="mobile-form">
          <input type="text" placeholder="Nome" value={newPresetDesc} onChange={(e) => setNewPresetDesc(e.target.value)} className="mobile-input" />
          <div className="m-input-row">
            <input type="number" placeholder="Valor fixo" value={newPresetAmount} onChange={(e) => setNewPresetAmount(e.target.value)} className="mobile-input flex-1" />
            <select value={newPresetType} onChange={(e) => setNewPresetType(e.target.value)} className="mobile-input flex-1">
              <option value="saida">Saída</option>
              <option value="entrada">Entrada</option>
            </select>
          </div>
          <input type="text" placeholder="Link da Imagem" value={newPresetImage} onChange={(e) => setNewPresetImage(e.target.value)} className="mobile-input" />
          <button type="submit" className="m-btn-submit">Salvar</button>
        </form>

        <ul className="m-transaction-list" style={{ marginTop: '1.5rem' }}>
          {presets.map((p) => (
            <li key={p.id} className="m-transaction-item">
              <div className="m-item-left">
                {p.image ? <img src={p.image} alt="icon" className="m-item-icon" /> : <div className="m-item-icon-placeholder"></div>}
                <span className="m-item-desc">{p.description}</span>
              </div>
              <button onClick={() => handleDeletePreset(p.id)} className="m-btn-delete">✕</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  // --- NOVA TELA DO COFRINHO NO MOBILE ---
  const renderCofrinho = () => (
    <div className="mobile-view">
      <header className="mobile-header"><h1>Cofrinho 🐷</h1></header>
      
      <div className="m-panel">
        <form className="mobile-form" onSubmit={(e) => e.preventDefault()}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>O que você quer alcançar?</label>
            <input type="text" value={goalName} onChange={(e) => setGoalName(e.target.value)} placeholder="Ex: Peças da Moto..." className="mobile-input" />
          </div>
          
          <div className="m-input-row" style={{ marginTop: '10px' }}>
            <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Valor Total</label>
              <input type="number" step="0.01" value={goalTarget} onChange={(e) => setGoalTarget(Number(e.target.value))} className="mobile-input" />
            </div>
            <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Já Guardado</label>
              <input type="number" step="0.01" value={goalCurrent} onChange={(e) => setGoalCurrent(Number(e.target.value))} className="mobile-input" />
            </div>
          </div>
          
          {/* NOVO: Botão para salvar no banco de dados */}
          <button onClick={handleUpdateMeta} className="m-btn-submit" style={{ backgroundColor: '#10B981', marginTop: '15px' }}>
            Salvar Alterações
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', padding: '1.5rem', backgroundColor: 'var(--bg-main)', borderRadius: '8px', textAlign: 'center', border: '1px dashed var(--border-color)' }}>
          <h3 style={{ marginBottom: '10px', fontSize: '1rem' }}>Progresso Atual</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10B981', margin: '0 0 10px 0' }}>{goalPercentage}%</p>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>
            {goalPercentage >= 100 ? (
              <span className="text-green">🎉 Parabéns! Você atingiu sua meta!</span>
            ) : (
              <>Faltam <strong>R$ {(goalTarget - goalCurrent > 0 ? goalTarget - goalCurrent : 0).toFixed(2)}</strong></>
            )}
          </p>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="mobile-view">
      <header className="mobile-header">
        <h1>Configurações</h1>
      </header>
      
      <div className="m-panel">
        <div className="m-setting-row" style={{ paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>Modo Escuro</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tema visual</span>
          </div>
          <label className="switch">
            <input type="checkbox" checked={isDarkMode} onChange={() => setIsDarkMode(!isDarkMode)} />
            <span className="slider round"></span>
          </label>
        </div>

        <hr style={{ border: '0', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0 1rem 0' }} />

        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Suporte</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Precisa de ajuda com o app?</p>
          <button onClick={handleSupport} className="m-btn-submit" style={{ backgroundColor: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6', width: '100%' }}>
            Falar com Suporte
          </button>
        </div>

        <hr style={{ border: '0', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0 1rem 0' }} />

        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Sessão</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Desconectar deste dispositivo.</p>
          <button onClick={handleLogout} className="m-btn-submit" style={{ backgroundColor: '#EF4444', width: '100%' }}>
            Sair da Conta
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mobile-app-container">
      {/* Navegação Fixa no Topo */}
      <nav className="mobile-top-nav">
        <h2 className="m-nav-title">Financeiro</h2>
        <div className="m-nav-buttons">
          <button className={`m-nav-btn ${currentView === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentView('dashboard')}>📊</button>
          <button className={`m-nav-btn ${currentView === 'history' ? 'active' : ''}`} onClick={() => setCurrentView('history')}>📅</button>
          <button className={`m-nav-btn ${currentView === 'presets' ? 'active' : ''}`} onClick={() => setCurrentView('presets')}>⚡</button>
          <button className={`m-nav-btn ${currentView === 'cofrinho' ? 'active' : ''}`} onClick={() => setCurrentView('cofrinho')}>🐷</button>
          <button className={`m-nav-btn ${currentView === 'settings' ? 'active' : ''}`} onClick={() => setCurrentView('settings')}>⚙️</button>
        </div>
      </nav>

      <main className="mobile-main-content">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'history' && renderHistory()}
        {currentView === 'presets' && renderPresets()}
        {currentView === 'cofrinho' && renderCofrinho()}
        {currentView === 'settings' && renderSettings()}
      </main>
    </div>
  );
};

export default Mobile;