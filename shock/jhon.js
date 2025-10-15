const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;
app.use(bodyParser.json());

let cursos = [
  { id: 1, nome: "Introdução do JavaScript", duracao: 20, preco: 150.00, categoria: "Programação" },
  { id: 2, nome: "Design Gráfico com Fotoshop", duracao: 15, preco: 100.00, categoria: "Design" },
  { id: 3, nome: "Banco de Dados SQL", duracao: 25, preco: 300.00, categoria: "Banco de Dados" }
];

let nextId = 4;
const generateId = () => nextId++;

const getCursoById = (id) => cursos.find(c => c.id === id);
const getIndexById = (id) => cursos.findIndex(c => c.id === id);

app.get('/cursos', (req, res) => {
  let filtered = cursos.filter(c => 
    (!req.query.precoMax || c.preco <= parseFloat(req.query.precoMax)) &&
    (!req.query.categoria || c.categoria.toLowerCase() === req.query.categoria.toLowerCase())
  );
  res.json(filtered);
});

app.get('/cursos/:id', (req, res) => {
  const curso = getCursoById(parseInt(req.params.id));
  if (!curso) return res.status(404).json({ error: 'Curso não encontrado' });
  res.json(curso);
});

app.post('/cursos', (req, res) => {
  const { nome, duracao, preco, categoria } = req.body;
  if (!nome || !duracao || !preco || !categoria) return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  const novoCurso = { id: generateId(), nome, duracao: parseInt(duracao), preco: parseFloat(preco), categoria };
  cursos.push(novoCurso);
  res.status(201).json(novoCurso);
});

app.put('/cursos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = getIndexById(id);
  if (index === -1) return res.status(404).json({ error: 'Curso não encontrado' });
  const { nome, duracao, preco, categoria } = req.body;
  if (nome) cursos[index].nome = nome;
  if (duracao !== undefined) cursos[index].duracao = parseInt(duracao);
  if (preco !== undefined) cursos[index].preco = parseFloat(preco);
  if (categoria) cursos[index].categoria = categoria;
  res.json(cursos[index]);
});

app.delete('/cursos/:id', (req, res) => {
  const index = getIndexById(parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Curso não encontrado' });
  cursos.splice(index, 1);
  res.status(204).send();
});

app.get('/cursos/count', (req, res) => res.json({ total: cursos.length }));

app.get('/cursos/first', (req, res) => cursos[0] ? res.json(cursos[0]) : res.status(404).json({ error: 'Nenhum curso cadastrado' }));

app.get('/cursos/last', (req, res) => cursos[cursos.length - 1] ? res.json(cursos[cursos.length - 1]) : res.status(404).json({ error: 'Nenhum curso cadastrado' }));

app.post('/cursos/bulk', (req, res) => {
  const novosCursos = req.body;
  if (!Array.isArray(novosCursos) || !novosCursos.length) return res.status(400).json({ error: 'Deve enviar um array de cursos' });
  const cursosCriados = [];
  const erros = [];
  novosCursos.forEach((data, index) => {
    const { nome, duracao, preco, categoria } = data;
    if (nome && duracao && preco && categoria) {
      const novoCurso = { id: generateId(), nome, duracao: parseInt(duracao), preco: parseFloat(preco), categoria };
      cursos.push(novoCurso);
      cursosCriados.push(novoCurso);
    } else erros.push(`Erro no item ${index + 1}: Campos obrigatórios ausentes`);
  });
  if (erros.length) return res.status(400).json({ erros, cursosCriados });
  res.status(201).json(cursosCriados);
});

app.get('/cursos/stats', (req, res) => {
  if (!cursos.length) return res.status(404).json({ error: 'Nenhum curso cadastrado' });
  const totalDuracao = cursos.reduce((sum, c) => sum + c.duracao, 0);
  const totalPreco = cursos.reduce((sum, c) => sum + c.preco, 0);
  const mediaDuracao = (totalDuracao / cursos.length).toFixed(2);
  const mediaPreco = (totalPreco / cursos.length).toFixed(2);
  const precoMin = Math.min(...cursos.map(c => c.preco)).toFixed(2);
  const precoMax = Math.max(...cursos.map(c => c.preco)).toFixed(2);
  const categorias = [...new Set(cursos.map(c => c.categoria))];
  res.json({
    totalCursos: cursos.length,
    mediaDuracao,
    mediaPreco,
    precoMin,
    precoMax,
    categoriasUnicas: categorias.length,
    categorias
  });
});

app.listen(port, () => console.log(`API de Cursos rodando em http://localhost:${port}`));
