import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area
} from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const getCurrentMonth = () => new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [transactionMonth, setTransactionMonth] = useState(getCurrentMonth());
  const [historyData, setHistoryData] = useState([]);

  // --- STATES DA META (COFRINHO) ---
  const [goalName, setGoalName] = useState('Acessórios FZ15');
  const [goalTarget, setGoalTarget] = useState(1000);
  const [goalCurrent, setGoalCurrent] = useState(650);

  const [transactions, setTransactions] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('saida');
  const [image, setImage] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState('');

  // --- PRESETS AGORA COMEÇAM VAZIOS E VÊM DO BANCO ---
  const [presets, setPresets] = useState([]);
  
  const [newPresetDesc, setNewPresetDesc] = useState('');
  const [newPresetAmount, setNewPresetAmount] = useState('');
  const [newPresetType, setNewPresetType] = useState('saida');
  const [newPresetImage, setNewPresetImage] = useState('');

  const API_URL = 'http://localhost:5000/api/transacoes';
  const HISTORY_URL = 'http://localhost:5000/api/historico';
  const META_URL = 'http://localhost:5000/api/meta';
  const PRESETS_URL = 'http://localhost:5000/api/presets';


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

  // --- CARREGAMENTO INICIAL DE DADOS ---
  useEffect(() => {
    // Carrega a Meta
    axios.get(META_URL)
      .then(response => {
        setGoalName(response.data.nome);
        setGoalTarget(response.data.alvo);
        setGoalCurrent(response.data.atual);
      })
      .catch(error => console.error("Erro ao carregar meta:", error));

    // Carrega os Presets do Banco de Dados
    fetchPresets();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`${API_URL}?month=${selectedMonth}`);
      setTransactions(response.data);
    } catch (error) { console.error("Erro ao buscar transações:", error); }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(HISTORY_URL);
      setHistoryData(response.data);
    } catch (error) { console.error("Erro ao buscar histórico:", error); }
  };

  const fetchPresets = async () => {
    try {
      const response = await axios.get(PRESETS_URL);
      setPresets(response.data);
    } catch (error) { console.error("Erro ao carregar presets:", error); }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!description || !amount || !transactionMonth) return;

    const newTransaction = { 
      description, 
      amount: parseFloat(amount), 
      type,
      data: transactionMonth,
      image: image 
    };

    try {
      await axios.post(API_URL, newTransaction);
      fetchTransactions(); 
      setDescription('');
      setAmount('');
      setImage('');
      setSelectedPresetId(''); 
    } catch (error) { console.error("Erro ao salvar transação:", error); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja excluir este registro?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchTransactions();
      } catch (error) { console.error("Erro ao deletar transação:", error); }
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

  // --- FUNÇÃO PARA SALVAR O PRESET NO BANCO DE DADOS ---
  const handleAddPreset = async (e) => {
    e.preventDefault();
    if (!newPresetDesc) return;

    const newPreset = {
      description: newPresetDesc,
      amount: newPresetAmount ? parseFloat(newPresetAmount) : '',
      type: newPresetType,
      image: newPresetImage
    };

    try {
      await axios.post(PRESETS_URL, newPreset);
      fetchPresets(); // Recarrega os presets do banco
      setNewPresetDesc('');
      setNewPresetAmount('');
      setNewPresetType('saida');
      setNewPresetImage('');
    } catch (error) { console.error("Erro ao criar preset:", error); }
  };

  // --- FUNÇÃO PARA DELETAR O PRESET DO BANCO DE DADOS ---
  const handleDeletePreset = async (id) => {
    if(window.confirm("Excluir este preset permanentemente?")) {
      try {
        await axios.delete(`${PRESETS_URL}/${id}`);
        fetchPresets(); // Atualiza a lista
      } catch (error) { console.error("Erro ao excluir preset:", error); }
    }
  };

  const handleSaveMeta = async () => {
    try {
      await axios.post(META_URL, {
        nome: goalName,
        alvo: goalTarget,
        atual: goalCurrent
      });
      alert("Meta atualizada e salva no banco de dados! 🚀");
    } catch (error) { alert("Erro ao salvar meta"); }
  };

  const handleLogout = () => alert("Sessão encerrada!");
  const handleSupport = () => window.location.href = "mailto:suporte@seusistema.com";

  const totalEntradas = transactions.filter(t => t.type === 'entrada').reduce((acc, curr) => acc + curr.amount, 0);
  const totalSaidas = transactions.filter(t => t.type === 'saida').reduce((acc, curr) => acc + curr.amount, 0);
  const saldo = totalEntradas - totalSaidas;

  const pieData = [{ name: 'Entradas', value: totalEntradas }, { name: 'Saídas', value: totalSaidas }];
  const barData = [{ name: 'Resumo Financeiro', Entradas: totalEntradas, Saídas: totalSaidas }];
  const COLORS = ['#10B981', '#EF4444'];
  const goalPercentage = goalTarget > 0 ? Math.min(100, Math.round((goalCurrent / goalTarget) * 100)) : 0;
  
  const renderDashboard = () => (
    <>
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img 
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" 
            alt="Avatar" 
            style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid #3b82f6', padding: '2px', backgroundColor: 'var(--bg-panel)' }} 
          />
          <div>
            <h1 style={{ fontSize: '1.4rem', margin: '0 0 4px 0', color: 'var(--text-main)' }}>
              Olá, Vinicius Alves Caetano! 👋
            </h1>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Engenheiro de Software Jr. (4º Período) • {new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'long' })}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '500' }}>
              Meta: {goalName}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
              <div style={{ width: '120px', height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ width: `${goalPercentage}%`, height: '100%', backgroundColor: '#10B981', borderRadius: '10px', transition: 'width 0.5s ease' }}></div>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 'bold' }}>{goalPercentage}%</span>
            </div>
          </div>

          <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '25px' }}>
            <input 
              type="month" 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-panel)', color: 'var(--text-main)', cursor: 'pointer', outline: 'none', fontWeight: '500' }}
            />
          </div>
        </div>

      </header>

      <section className="summary-cards">
        <div className="card"><h3>Entradas</h3><p className="text-green">R$ {totalEntradas.toFixed(2)}</p></div>
        <div className="card"><h3>Saídas</h3><p className="text-red">R$ {totalSaidas.toFixed(2)}</p></div>
        <div className={`card ${saldo >= 0 ? 'border-green' : 'border-red'}`}><h3>Saldo Atual</h3><p className={saldo >= 0 ? 'text-green' : 'text-red'}>R$ {saldo.toFixed(2)}</p></div>
      </section>

      <section className="dashboard-grid">
        <div className="panel form-panel">
          <h2>Nova Movimentação</h2>
          <form onSubmit={handleAddTransaction}>
            <div className="input-group">
              <label>Mês de Referência</label>
              <input type="month" value={transactionMonth} onChange={(e) => setTransactionMonth(e.target.value)} />
            </div>

            <div className="input-group">
              <label>⚡ Preenchimento Rápido (Presets)</label>
              <select 
                value={selectedPresetId} 
                onChange={handleApplyPreset} 
                className="preset-select"
              >
                <option value="" disabled>Escolha um preset ou preencha manualmente...</option>
                {presets.map(p => <option key={p.id} value={p.id}>{p.description}</option>)}
              </select>
            </div>

            {image && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                <img src={image} alt="Ícone selecionado" style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '8px', backgroundColor: '#f1f5f9', padding: '4px' }} />
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Ícone do Preset aplicado</span>
              </div>
            )}

            <div className="input-group">
              <label>Descrição</label>
              <input type="text" placeholder="Ex: Conta de Luz..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="input-row">
              <div className="input-group"><label>Valor (R$)</label><input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
              <div className="input-group"><label>Tipo</label><select value={type} onChange={(e) => setType(e.target.value)}><option value="saida">Saída</option><option value="entrada">Entrada</option></select></div>
            </div>
            <button type="submit" className="btn-submit">Registrar</button>
          </form>
        </div>

        <div className="panel chart-panel">
          <h2>Comparativo</h2>
          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 11, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="var(--text-main)" />
              <YAxis stroke="var(--text-main)" tickFormatter={(value) => `R$ ${value}`} />
              <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} contentStyle={{ backgroundColor: 'var(--bg-panel)', color: 'var(--text-main)' }} />
              <Legend />
              <Bar dataKey="Entradas" fill="#10B981" opacity={0.6} radius={[8, 8, 0, 0]} />
              <Bar dataKey="Saídas" fill="#EF4444" opacity={0.6} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel list-panel">
          <h2>Histórico do Mês ({selectedMonth.split('-').reverse().join('/')})</h2>
          {transactions.length === 0 ? <p className="empty-state">Nenhuma movimentação registrada neste mês.</p> : (
            <ul className="transaction-list">
              {transactions.map(t => (
                <li key={t.id} className="transaction-item">
                  <div className="item-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {t.image ? (
                      <img src={t.image} alt="icon" style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '50%', backgroundColor: '#f8fafc', padding: '4px', border: '1px solid var(--border-color)' }} />
                    ) : (
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>💰</div>
                    )}
                    <span className="item-desc">{t.description}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span className={`item-amount ${t.type === 'entrada' ? 'text-green' : 'text-red'}`}>
                      {t.type === 'entrada' ? '+' : '-'} R$ {t.amount.toFixed(2)}
                    </span>
                    <button onClick={() => handleDelete(t.id)} className="btn-delete" title="Excluir">✕</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel chart-panel">
          <h2>Proporção</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} contentStyle={{ backgroundColor: 'var(--bg-panel)', color: 'var(--text-main)' }} />
              <Legend wrapperStyle={{ color: 'var(--text-main)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );

  const renderHistory = () => (
    <>
      <header className="header"><h1>Histórico Geral</h1></header>
      
      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <h2>Evolução do Saldo</h2>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={[...historyData].reverse()} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="mes" stroke="var(--text-main)" />
            <YAxis stroke="var(--text-main)" />
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel)', color: 'var(--text-main)' }}/>
            <Area type="monotone" dataKey="saldo" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSaldo)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="panel">
        <h2>Resumo por Mês</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '1rem' }}>Mês/Ano</th>
                <th style={{ padding: '1rem' }}>Entradas</th>
                <th style={{ padding: '1rem' }}>Saídas</th>
                <th style={{ padding: '1rem' }}>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {historyData.map((mes, index) => (
                <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem' }}><strong>{mes.mes}</strong></td>
                  <td className="text-green" style={{ padding: '1rem' }}>R$ {mes.entradas.toFixed(2)}</td>
                  <td className="text-red" style={{ padding: '1rem' }}>R$ {mes.saidas.toFixed(2)}</td>
                  <td style={{ padding: '1rem', fontWeight: 'bold', color: mes.saldo >= 0 ? '#10B981' : '#EF4444' }}>R$ {mes.saldo.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  const renderPresets = () => (
    <>
      <header className="header"><h1>Gerenciar Presets</h1></header>
      <div className="panel">
        <h2>Criar Novo Preset</h2>
        <form onSubmit={handleAddPreset} className="preset-form">
          <div className="input-group">
            <label>Nome do Preset</label>
            <input type="text" placeholder="Ex: Conta de Água" value={newPresetDesc} onChange={(e) => setNewPresetDesc(e.target.value)} />
          </div>
          <div className="input-row">
            <div className="input-group">
              <label>Valor Fixo (Opcional)</label>
              <input type="number" step="0.01" placeholder="Deixe em branco se for variável" value={newPresetAmount} onChange={(e) => setNewPresetAmount(e.target.value)} />
            </div>
            <div className="input-group">
              <label>Tipo</label>
              <select value={newPresetType} onChange={(e) => setNewPresetType(e.target.value)}>
                <option value="saida">Saída</option>
                <option value="entrada">Entrada</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label>Link da Imagem / Ícone (Opcional)</label>
            <input type="text" placeholder="Cole o link de uma imagem (ex: Flaticon, Google Images)" value={newPresetImage} onChange={(e) => setNewPresetImage(e.target.value)} />
            {newPresetImage && <img src={newPresetImage} alt="Preview" style={{ width: '40px', marginTop: '10px', borderRadius: '4px' }} />}
          </div>
          <button type="submit" className="btn-submit">Salvar Preset</button>
        </form>

        <h2 style={{ marginTop: '2.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Meus Presets</h2>
        <ul className="transaction-list">
          {presets.map((p) => (
            <li key={p.id} className="transaction-item" style={{ alignItems: 'center' }}>
              <div className="item-info" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {p.image ? (
                  <img src={p.image} alt="icon" style={{ width: '30px', height: '30px', objectFit: 'contain' }} />
                ) : (
                  <div style={{ width: '30px', height: '30px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}></div>
                )}
                <span className="item-desc">{p.description}</span>
                <span className={`item-amount ${p.type === 'entrada' ? 'text-green' : 'text-red'}`}>
                  {p.type === 'entrada' ? 'Entrada' : 'Saída'} {p.amount ? `| R$ ${parseFloat(p.amount).toFixed(2)}` : '| Valor a preencher'}
                </span>
              </div>
              <button onClick={() => handleDeletePreset(p.id)} className="btn-delete" title="Excluir Preset">✕</button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  const renderSettings = () => (
    <>
      <header className="header"><h1>Configurações</h1></header>
      <div className="panel settings-panel">
        <div className="setting-item">
          <div><h3>Modo Escuro (Dark Mode)</h3><p>Muda o tema visual do sistema</p></div>
          <label className="switch"><input type="checkbox" checked={isDarkMode} onChange={() => setIsDarkMode(!isDarkMode)} /><span className="slider round"></span></label>
        </div>
        <hr className="divider" />
        <div className="setting-item">
          <div><h3>Suporte</h3><p>Precisa de ajuda? Fale com a equipe.</p></div>
          <button onClick={handleSupport} className="btn-outline">Entrar em Contato</button>
        </div>
        <hr className="divider" />
        <div className="setting-item">
          <div><h3>Sessão</h3><p>Desconectar sua conta do dispositivo atual.</p></div>
          <button onClick={handleLogout} className="btn-danger">Sair da Conta</button>
        </div>
      </div>
    </>
  );

  const renderCofrinho = () => (
    <>
      <header className="header"><h1>Cofrinho de Metas <img 
      src="https://cdn.iconscout.com/icon/premium/png-512-thumb/painel-icon-svg-download-png-11116531.png?f=webp&w=256" 
      alt="Ícone Painel" 
      className="header-icon" 
    /></h1></header>
      <div className="panel form-panel">
        <h2>Definir e Atualizar Meta</h2>
        <div className="input-group">
          <label>O que você quer alcançar?</label>
          <input type="text" value={goalName} onChange={(e) => setGoalName(e.target.value)} placeholder="Ex: Peças da Moto, Viagem..." />
        </div>
        <div className="input-row">
          <div className="input-group">
            <label>Valor Total da Meta (R$)</label>
            <input type="number" step="0.01" value={goalTarget} onChange={(e) => setGoalTarget(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <label>Quanto você já tem guardado? (R$)</label>
            <input type="number" step="0.01" value={goalCurrent} onChange={(e) => setGoalCurrent(Number(e.target.value))} />
          </div>
        </div>

        <button onClick={handleSaveMeta} className="btn-submit" style={{ marginTop: '1rem', backgroundColor: '#10B981' }}>
          Salvar Alterações da Meta
        </button>

        <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'var(--bg-panel)', borderRadius: '8px', textAlign: 'center', border: '2px dashed var(--border-color)' }}>
          <h3 style={{ marginBottom: '10px', color: 'var(--text-main)' }}>Progresso Atual</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10B981', margin: '0 0 10px 0' }}>{goalPercentage}%</p>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1.1rem' }}>
            {goalPercentage >= 100 ? (
              <span className="text-green">🎉 Parabéns! Você atingiu sua meta!</span>
            ) : (
              <>Faltam <strong>R$ {(goalTarget - goalCurrent > 0 ? goalTarget - goalCurrent : 0).toFixed(2)}</strong> para você alcançar seu objetivo!</>
            )}
          </p>
        </div>
      </div>
    </>
  );

// --- LÓGICA DE EVOLUÇÃO DA ÁRVORE ---
  const getTreeImage = () => {
    if (goalPercentage < 10) return "https://cdn-icons-png.flaticon.com/512/3256/3256093.png"; // Estágio 1: Só a folhinha brotando
    if (goalPercentage < 50) return "https://cdn-icons-png.flaticon.com/512/3256/3256094.png"; // Estágio 2: Plantinha crescendo
    if (goalPercentage < 100) return "https://cdn-icons-png.flaticon.com/512/3256/3256089.png"; // Estágio 3: Quase na metade
    return "https://cdn-icons-png.flaticon.com/512/3256/3256100.png"; // Estágio 4: Árvore completa 100%
  };

  return (
    <div className="app-container" style={{ position: 'relative' }}>
      <aside className="sidebar">
        <div className="sidebar-header"><h2>Painel Financeiro</h2></div>
        <nav className="sidebar-nav">
          <button className={`nav-btn ${currentView === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentView('dashboard')}>📊 Dashboard</button>
          <button className={`nav-btn ${currentView === 'history' ? 'active' : ''}`} onClick={() => setCurrentView('history')}>📅 Histórico</button>
          <button className={`nav-btn ${currentView === 'presets' ? 'active' : ''}`} onClick={() => setCurrentView('presets')}>⚡ Presets</button>
          <button className={`nav-btn ${currentView === 'cofrinho' ? 'active' : ''}`} onClick={() => setCurrentView('cofrinho')}>🐷 Cofrinho</button>
          <button className={`nav-btn ${currentView === 'settings' ? 'active' : ''}`} onClick={() => setCurrentView('settings')}>⚙️ Configurações</button>
        </nav>
      </aside>


{currentView === 'dashboard' && (
  <svg viewBox="0 0 250 600" className="watermark-tree" xmlns="http://www.w3.org/2000/svg">
    {goalPercentage >= 1 && (
      <path 
        d="M0,600 Q125,560 250,600 Z" 
        fill="#5D4037" 
        opacity="0.2"
        stroke="none"
      />
    )}

    <g fill="none" stroke="#10B981" strokeLinecap="round" strokeLinejoin="round">
      {goalPercentage >= 2 && <path d="M125,600 L125,550" strokeWidth="10" />}
      {goalPercentage >= 4 && <path d="M125,550 Q125,520 130,480" strokeWidth="8" />}
      {goalPercentage >= 6 && <path d="M130,480 Q120,450 125,420" strokeWidth="7" />}
      {goalPercentage >= 8 && <path d="M125,420 Q130,380 125,350" strokeWidth="6" />}
      {goalPercentage >= 10 && <path d="M125,350 L125,300" strokeWidth="5" />}

      {goalPercentage >= 12 && <path d="M130,480 L90,440" strokeWidth="5" />}
      {goalPercentage >= 13 && <path d="M90,440 L75,445" strokeWidth="2" />} {/* Sub nova */}
      {goalPercentage >= 14 && <path d="M130,480 L160,440" strokeWidth="5" />}
      {goalPercentage >= 15 && <path d="M160,440 L175,445" strokeWidth="2" />} {/* Sub nova */}
      {goalPercentage >= 16 && <path d="M90,440 Q60,430 40,450" strokeWidth="4" />}
      {goalPercentage >= 18 && <path d="M160,440 Q190,430 210,450" strokeWidth="4" />}
      {goalPercentage >= 20 && <path d="M125,420 L100,380" strokeWidth="4" />}
      {goalPercentage >= 21 && <path d="M100,380 L85,385" strokeWidth="2" />} {/* Sub nova */}
      {goalPercentage >= 22 && <path d="M125,420 L150,380" strokeWidth="4" />}
      {goalPercentage >= 23 && <path d="M150,380 L165,385" strokeWidth="2" />} {/* Sub nova */}
      {goalPercentage >= 24 && <path d="M100,380 Q70,370 50,390" strokeWidth="3" />}
      {goalPercentage >= 26 && <path d="M150,380 Q180,370 200,390" strokeWidth="3" />}
      {goalPercentage >= 28 && <path d="M125,350 L80,310" strokeWidth="4" />}
      {goalPercentage >= 30 && <path d="M125,350 L170,310" strokeWidth="4" />}

      {/* 31-60%: Estrutura Intermediária (Média) + SUBS */}
      {goalPercentage >= 32 && <path d="M125,300 Q135,250 125,200" strokeWidth="5" />}
      {goalPercentage >= 34 && <path d="M125,300 L95,260" strokeWidth="3" />}
      {goalPercentage >= 35 && <path d="M95,260 L85,265" strokeWidth="1.5" />} {/* Sub nova */}
      {goalPercentage >= 36 && <path d="M125,300 L155,260" strokeWidth="3" />}
      {goalPercentage >= 37 && <path d="M155,260 L165,265" strokeWidth="1.5" />} {/* Sub nova */}
      {goalPercentage >= 38 && <path d="M95,260 Q70,250 50,270" strokeWidth="2.5" />}
      {goalPercentage >= 40 && <path d="M155,260 Q180,250 200,270" strokeWidth="2.5" />}
      {goalPercentage >= 42 && <path d="M125,250 L100,210" strokeWidth="3" />}
      {goalPercentage >= 43 && <path d="M100,210 L88,215" strokeWidth="1.5" />} {/* Sub nova */}
      {goalPercentage >= 44 && <path d="M125,250 L150,210" strokeWidth="3" />}
      {goalPercentage >= 45 && <path d="M150,210 L162,215" strokeWidth="1.5" />} {/* Sub nova */}
      {goalPercentage >= 46 && <path d="M100,210 Q80,200 60,220" strokeWidth="2" />}
      {goalPercentage >= 48 && <path d="M150,210 Q170,200 190,220" strokeWidth="2" />}
      {goalPercentage >= 50 && <path d="M125,200 L125,150" strokeWidth="4" />}
      {goalPercentage >= 52 && <path d="M125,200 L85,160" strokeWidth="2.5" />}
      {goalPercentage >= 53 && <path d="M85,160 L75,155" strokeWidth="1" />} {/* Sub nova */}
      {goalPercentage >= 54 && <path d="M125,200 L165,160" strokeWidth="2.5" />}
      {goalPercentage >= 55 && <path d="M165,160 L175,155" strokeWidth="1" />} {/* Sub nova */}
      {goalPercentage >= 56 && <path d="M85,160 Q60,150 40,170" strokeWidth="2" />}
      {goalPercentage >= 58 && <path d="M165,160 Q190,150 210,170" strokeWidth="2" />}
      {goalPercentage >= 60 && <path d="M125,180 L100,140" strokeWidth="2" />}

      {/* 61-90%: Topo e Ramificações Finas + SUBS */}
      {goalPercentage >= 62 && <path d="M125,150 Q130,100 125,50" strokeWidth="3" />}
      {goalPercentage >= 64 && <path d="M125,150 L90,110" strokeWidth="2" />}
      {goalPercentage >= 65 && <path d="M90,110 L82,105" strokeWidth="1" />} {/* Sub nova */}
      {goalPercentage >= 66 && <path d="M125,150 L160,110" strokeWidth="2" />}
      {goalPercentage >= 67 && <path d="M160,110 L168,105" strokeWidth="1" />} {/* Sub nova */}
      {goalPercentage >= 68 && <path d="M90,110 Q70,100 55,120" strokeWidth="1.5" />}
      {goalPercentage >= 70 && <path d="M160,110 Q180,100 195,120" strokeWidth="1.5" />}
      {goalPercentage >= 75 && <path d="M125,100 L100,60" strokeWidth="2" />}
      {goalPercentage >= 77 && <path d="M100,60 L90,55" strokeWidth="1" />} {/* Sub nova */}
      {goalPercentage >= 80 && <path d="M125,100 L150,60" strokeWidth="2" />}
      {goalPercentage >= 82 && <path d="M150,60 L160,55" strokeWidth="1" />} {/* Sub nova */}
      {goalPercentage >= 85 && <path d="M100,60 Q80,50 70,70" strokeWidth="1" />}
      {goalPercentage >= 90 && <path d="M150,60 Q170,50 180,70" strokeWidth="1" />}

      {/* 91-100%: Floração e Pontas de Ouro */}
      {goalPercentage >= 92 && <path d="M125,50 L110,20" strokeWidth="1.5" />}
      {goalPercentage >= 94 && <path d="M125,50 L140,20" strokeWidth="1.5" />}
      {goalPercentage >= 96 && <path d="M110,20 Q100,10 90,25" strokeWidth="1" stroke="#FFD700" />}
      {goalPercentage >= 98 && <path d="M140,20 Q150,10 160,25" strokeWidth="1" stroke="#FFD700" />}
      {goalPercentage >= 100 && <path d="M125,50 L125,10" strokeWidth="2" stroke="#FFD700" />}
{/* 91-100%: Floração e Estrela Radiante */}
            {goalPercentage >= 92 && <path d="M125,50 L110,20" strokeWidth="1.5" stroke="#10B981" />}
            {goalPercentage >= 94 && <path d="M125,50 L140,20" strokeWidth="1.5" stroke="#10B981" />}
            
            {goalPercentage >= 100 && (
              <g className="star-victory">
                {/* Definição do Brilho (Glow) */}
                <defs>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>

                {/* Feixes de Luz (Raios) */}
                <g stroke="#FFD700" strokeWidth="0.5" opacity="0.8">
                  <line x1="125" y1="15" x2="125" y2="-5" className="ray" />
                  <line x1="125" y1="15" x2="125" y2="35" className="ray" />
                  <line x1="125" y1="15" x2="105" y2="15" className="ray" />
                  <line x1="125" y1="15" x2="145" y2="15" className="ray" />
                  <line x1="125" y1="15" x2="110" y2="0" className="ray" />
                  <line x1="125" y1="15" x2="140" y2="30" className="ray" />
                  <line x1="125" y1="15" x2="110" y2="30" className="ray" />
                  <line x1="125" y1="15" x2="140" y2="0" className="ray" />
                </g>

                {/* Estrela Central Clara e Brilhante */}
                <path 
                  d="M125,2 L129,11 L139,12 L131,19 L133,29 L125,24 L117,29 L119,19 L111,12 L121,11 Z" 
                  fill="#FFF" 
                  stroke="#FFD700" 
                  strokeWidth="1"
                  filter="url(#glow)"
                />
              </g>
            )}
    </g>
  </svg>
)}

      <main className="main-content">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'history' && renderHistory()}
        {currentView === 'presets' && renderPresets()}
        {currentView === 'cofrinho' && renderCofrinho()}
        {currentView === 'settings' && renderSettings()}
      </main>
    </div>
  );
};

export default Dashboard;