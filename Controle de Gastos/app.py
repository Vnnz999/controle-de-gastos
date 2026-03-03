import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DATABASE = 'controle_gastos_v2.db'

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with app.app_context():
        conn = get_db_connection()
        
        # 1. Tabela de Transações
        conn.execute('''
            CREATE TABLE IF NOT EXISTS transacoes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                descricao TEXT NOT NULL,
                valor REAL NOT NULL,
                tipo TEXT NOT NULL,
                data TEXT NOT NULL,
                imagem TEXT
            )
        ''')

        # 2. Tabela de Metas
        conn.execute('''
            CREATE TABLE IF NOT EXISTS metas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                alvo REAL NOT NULL,
                atual REAL NOT NULL
            )
        ''')
        
        # 3. Tabela de Presets (NOVO!)
        conn.execute('''
            CREATE TABLE IF NOT EXISTS presets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                descricao TEXT NOT NULL,
                valor REAL,
                tipo TEXT NOT NULL,
                imagem TEXT
            )
        ''')

        # Cria meta padrão se não existir
        if conn.execute('SELECT count(*) FROM metas').fetchone()[0] == 0:
            conn.execute('INSERT INTO metas (nome, alvo, atual) VALUES (?, ?, ?)', ('Acessórios FZ15', 1000.0, 650.0))
            
        # Cria alguns presets padrão se a tabela estiver vazia (Opcional)
        if conn.execute('SELECT count(*) FROM presets').fetchone()[0] == 0:
            presets_iniciais = [
                ('Gasolina da FZ15', 50.0, 'saida', 'https://cdn-icons-png.flaticon.com/512/4433/4433058.png'),
                ('Salário Dev Jr', 3500.0, 'entrada', 'https://cdn-icons-png.flaticon.com/512/3135/3135679.png'),
                ('Faculdade', 850.0, 'saida', 'https://cdn-icons-png.flaticon.com/512/2231/2231662.png')
            ]
            conn.executemany('INSERT INTO presets (descricao, valor, tipo, imagem) VALUES (?, ?, ?, ?)', presets_iniciais)

        conn.commit()
        conn.close()

init_db()

# --- ROTAS DE PRESETS (NOVO!) ---

@app.route('/api/presets', methods=['GET'])
def listar_presets():
    try:
        conn = get_db_connection()
        presets_db = conn.execute('SELECT * FROM presets').fetchall()
        presets = []
        for row in presets_db:
            presets.append({
                "id": row['id'],
                "description": row['descricao'],
                "amount": row['valor'] if row['valor'] else '', # Trata valor vazio
                "type": row['tipo'],
                "image": row['imagem']
            })
        return jsonify(presets), 200
    except Exception as e:
        return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/presets', methods=['POST'])
def adicionar_preset():
    try:
        dados = request.get_json()
        conn = get_db_connection()
        conn.execute('INSERT INTO presets (descricao, valor, tipo, imagem) VALUES (?, ?, ?, ?)',
                     (dados['description'], dados['amount'] if dados['amount'] else None, dados['type'], dados.get('image', '')))
        conn.commit()
        return jsonify({"mensagem": "Preset salvo!"}), 201
    except Exception as e:
        return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/presets/<int:id>', methods=['DELETE'])
def deletar_preset(id):
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM presets WHERE id = ?', (id,))
        conn.commit()
        return jsonify({"mensagem": "Preset removido!"}), 200
    except Exception as e:
        return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

# --- ROTAS EXISTENTES (TRANSACÕES E META) ---

@app.route('/api/meta', methods=['GET', 'POST'])
def handle_meta():
    try:
        conn = get_db_connection()
        if request.method == 'GET':
            meta = conn.execute('SELECT * FROM metas WHERE id = 1').fetchone()
            return jsonify(dict(meta)), 200
        if request.method == 'POST':
            dados = request.get_json()
            conn.execute('UPDATE metas SET nome = ?, alvo = ?, atual = ? WHERE id = 1', 
                        (dados['nome'], float(dados['alvo']), float(dados['atual'])))
            conn.commit()
            return jsonify({'mensagem': 'Atualizado!'}), 200
    except Exception as e: return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/transacoes', methods=['GET'])
def listar_transacoes():
    try:
        mes_filtro = request.args.get('month')
        conn = get_db_connection()
        query = "SELECT * FROM transacoes WHERE data = ? ORDER BY id DESC" if mes_filtro else "SELECT * FROM transacoes ORDER BY id DESC"
        params = (mes_filtro,) if mes_filtro else ()
        transacoes_db = conn.execute(query, params).fetchall()
        transacoes = [{
            "id": row['id'], "description": row['descricao'], "amount": float(row['valor']),
            "type": row['tipo'], "data": row['data'], "image": row['imagem']
        } for row in transacoes_db]
        return jsonify(transacoes), 200
    except Exception as e: return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/transacoes', methods=['POST'])
def adicionar_transacao():
    try:
        dados = request.get_json()
        if not all([dados.get('description'), dados.get('amount'), dados.get('type'), dados.get('data')]):
            return jsonify({"erro": "Dados incompletos"}), 400
        conn = get_db_connection()
        conn.execute('INSERT INTO transacoes (descricao, valor, tipo, data, imagem) VALUES (?, ?, ?, ?, ?)',
                     (dados['description'], dados['amount'], dados['type'], dados['data'], dados.get('image', '')))
        conn.commit()
        return jsonify({"mensagem": "Sucesso!"}), 201
    except Exception as e: return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/transacoes/<int:id>', methods=['DELETE'])
def deletar_transacao(id):
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM transacoes WHERE id = ?', (id,))
        conn.commit()
        return jsonify({"mensagem": "Removido!"}), 200
    except Exception as e: return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/historico', methods=['GET'])
def obter_historico():
    try:
        conn = get_db_connection()
        cursor = conn.execute('''
            SELECT data as mes, SUM(CASE WHEN tipo='entrada' THEN valor ELSE 0 END) as e,
            SUM(CASE WHEN tipo='saida' THEN valor ELSE 0 END) as s FROM transacoes GROUP BY data ORDER BY data DESC
        ''')
        hist = [{"mes": r['mes'], "entradas": r['e'], "saidas": r['s'], "saldo": r['e']-r['s']} for r in cursor]
        return jsonify(hist), 200
    except Exception as e: return jsonify({"erro": str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

if __name__ == '__main__':
    app.run(debug=True, port=5000)